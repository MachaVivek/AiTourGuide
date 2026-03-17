from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, Depends, HTTPException
from otpService import generate_otp, verify_otp
from prisma_client import Prisma
from dependencies import get_db_instance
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

        user_data["isAdmin"] = True if request.email == "machavivek19@gmail.com" else False

        return user_data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/profile")
async def update_profile(request: UpdateProfileRequest, db: Prisma = Depends(get_db_instance)):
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