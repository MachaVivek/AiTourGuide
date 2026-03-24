from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, Depends, HTTPException, status, Cookie
from fastapi.responses import JSONResponse
from otpService import generate_otp, verify_otp
from prisma_client import Prisma
from dependencies import get_db_instance
from auth_utils import create_access_token, create_refresh_token, verify_token, get_current_user
import bcrypt


router = APIRouter(prefix="/users", tags=["Users"])

def hash_password(password: str) -> str:
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")  # store as string in DB

def verify_password(password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UpdateProfileRequest(BaseModel):
    id: str
    name: str | None = None
    lastName: str | None = None
    email: str | None = None
    phoneNumber: str | None = None
    bio: str | None = None
    interests: list[str] | None = None
    dob: str | None = None
    gender: str | None = None
    otherInfo: str | None = None

class UpdatePasswordRequest(BaseModel):
    email: EmailStr
    newPassword: str

@router.post("/register", response_model=UserCreate)
async def create_user(user: UserCreate, db: Prisma = Depends(get_db_instance)):
    try:
        # Check if email already exists
        existing_user = await db.user.find_unique(where={"email": user.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        new_user = await db.user.create(
            data={
                "email": user.email,
                "password": hash_password(user.password)
            }
        )
        return new_user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/login")
async def login_user(request: LoginRequest, db: Prisma = Depends(get_db_instance)):
    try:
        user = await db.user.find_unique(where={"email": request.email})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        if not verify_password(request.password, user.password):
            raise HTTPException(status_code=401, detail="Invalid password")

        if hasattr(user, "model_dump"):
            user_data = user.model_dump()
        elif hasattr(user, "dict"):
            user_data = user.dict()
        else:
            user_data = dict(user)

        user_data.pop("password", None)

        # generate tokens
        access_token = create_access_token(data={"sub": user.id})
        refresh_token = create_refresh_token(data={"sub": user.id})

        # save refresh token in db
        await db.user.update(
            where={"id": user.id},
            data={"refreshToken": refresh_token}
        )
        # create json response
        response = JSONResponse(content={
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "name": user.name,
                "role": user.role
            }
        })
        # set token in http only cookie
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="lax",  # CSRF protection
            max_age=7 * 24 * 60 * 60
        )

        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/refresh-token")
async def refresh_token(db: Prisma = Depends(get_db_instance), refresh_token: str | None = Cookie(default=None)):
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing"
        )
    
    # verify_token already throws proper exceptions
    payload = verify_token(refresh_token)
    user_id = payload.get("sub")

    user = await db.user.find_unique(where={"id": user_id})

    # Validate token against DB
    if not user or user.refreshToken != refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    new_access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": new_access_token,
        "token_type": "bearer",
        "role": user.role
    }

@router.post("/logout")
async def logout(db: Prisma = Depends(get_db_instance), user= Depends(get_current_user)):
    # clear refresh token from the db
    await db.user.update(
        where={"id": user.id},
        data={"refreshToken": None}
    )
    # clear the http only cookie in the browser response
    response = JSONResponse(content={"message": "Successfully logged out"})
    response.delete_cookie(
        key="refresh_token",
        httponly=True,
        secure=True,
        samesite="lax"
    )

    return response

@router.post("/profile")
async def update_profile(request: UpdateProfileRequest, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
        # Check if user exists
        existing_user = await db.user.find_unique(where={"id": request.id})
        if not existing_user:
            raise HTTPException(status_code=404, detail="User not found")

        # Update user
        updated_user = await db.user.update(
            where={"id": request.id},
            data={
                "name": request.name,
                "lastName": request.lastName,
                "email": request.email,
                "phoneNo": request.phoneNumber,
                "bio": request.bio,
                "interests": request.interests or [],
                "dob": request.dob,
                "gender": request.gender,
                "otherInfo": request.otherInfo,
            },
        )

        # Convert to dict safely
        if hasattr(updated_user, "model_dump"):
            user_data = updated_user.model_dump()
        elif hasattr(updated_user, "dict"):
            user_data = updated_user.dict()
        else:
            user_data = dict(updated_user)

        user_data.pop("password", None)

        return {"message": "Profile updated successfully", "data": user_data}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/send-otp")
async def send_otp(email: str):
    try:
        await generate_otp(email)
        return {"message": "OTP sent to email"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/verify-otp")
def verify(email: str, otp: str):
    try:
        if verify_otp(email, otp):
            return {"message": "OTP verified"}
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/update-password")
async def update_password(request: UpdatePasswordRequest, db: Prisma = Depends(get_db_instance)):
    try:
        user = await db.user.find_unique(where={"email": request.email})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        await db.user.update(
            where={"email": request.email},
            data={"password": hash_password(request.newPassword)}
        )
        return {"message": "Password updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))