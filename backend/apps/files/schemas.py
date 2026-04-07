from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime


class UploadFileRequest(BaseModel):
    title: str


class RenameFileRequest(BaseModel):
    title: str


class ShareFileRequest(BaseModel):
    group_id: Optional[uuid.UUID] = None
    user_id: Optional[uuid.UUID] = None

    def model_post_init(self, __context):
        if not self.group_id and not self.user_id:
            raise ValueError("Either group_id or user_id is required")
        if self.group_id and self.user_id:
            raise ValueError("Cannot share to both group and user at the same time")


class FileResponse(BaseModel):
    id: uuid.UUID
    title: str
    mime_type: str
    size_bytes: int
    status: str
    owner_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FileAccessResponse(BaseModel):
    id: uuid.UUID
    group_id: Optional[uuid.UUID]
    user_id: Optional[uuid.UUID]
    granted_by_id: Optional[uuid.UUID]
    granted_at: datetime

    class Config:
        from_attributes = True