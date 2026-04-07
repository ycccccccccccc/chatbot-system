from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime


class CreateChatRequest(BaseModel):
    title: Optional[str] = ""


class RenameChatRequest(BaseModel):
    title: str


class SendMessageRequest(BaseModel):
    content: str
    file_ids: Optional[list[uuid.UUID]] = []


class ChatResponse(BaseModel):
    id: uuid.UUID
    title: str
    owner_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MessageFileResponse(BaseModel):
    file_id: uuid.UUID
    file_title: str
    attachment_type: str

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: uuid.UUID
    role: str
    content: str
    files: list[MessageFileResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True