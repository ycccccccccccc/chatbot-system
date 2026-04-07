from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime


class CreateGroupRequest(BaseModel):
    name: str
    description: Optional[str] = ""


class UpdateGroupRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class AddMemberRequest(BaseModel):
    user_id: uuid.UUID
    role: str = "viewer"


class UpdateMemberRoleRequest(BaseModel):
    role: str


class GroupResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MemberResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    user_email: str
    role: str
    joined_at: datetime

    class Config:
        from_attributes = True