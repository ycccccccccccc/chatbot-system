from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid


class RegisterRequest(BaseModel):
    email: EmailStr
    username: str
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UpdateMeRequest(BaseModel):
    timezone: Optional[str] = None
    username: Optional[str] = None


class UpdateStatusRequest(BaseModel):
    status: str  # active | suspended | deleted


class UpdateRoleRequest(BaseModel):
    role: str  # admin | manager | user


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    username: str
    role: str
    status: str
    timezone: str
    is_mfa_enabled: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True