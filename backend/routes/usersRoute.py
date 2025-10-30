from pydantic import BaseModel, EmailStr
from fastapi import APIRouter, Depends, HTTPException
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

@router.post("/register", response_model=UserCreate)
async def create_user(user: UserCreate, db: Prisma = Depends(get_db_instance)):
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

@router.post("/login")
async def login_user(request: LoginRequest, db: Prisma = Depends(get_db_instance)):
    user = await db.user.find_unique(where={"email": request.email})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    if not verify_password(request.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid password")
    
    user_data = user.dict() if hasattr(user, "dict") else user
    user_data.pop("password", None)
    return user_data