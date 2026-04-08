from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, File
from typing import Optional
import uuid
from dependencies import get_current_user
from apps.files.services import create_file
from .schemas import (
    CreateChatRequest, RenameChatRequest,
    ChatResponse, MessageResponse,
)
from .services import (
    get_my_chats, get_chat, create_chat, rename_chat, delete_chat,
    get_messages, send_message, delete_message,
    ChatError, PermissionError, _build_message_response,
)

router = APIRouter(prefix="/api/chats", tags=["chats"])


# ── CHATS ──────────────────────────────────────────────

@router.get("/", response_model=list[ChatResponse])
def list_chats(user=Depends(get_current_user)):
    return [ChatResponse.model_validate(c) for c in get_my_chats(user)]


@router.post("/", response_model=ChatResponse)
def create_chat_route(body: CreateChatRequest, user=Depends(get_current_user)):
    chat = create_chat(user=user, title=body.title)
    return ChatResponse.model_validate(chat)


@router.get("/{chat_id}", response_model=ChatResponse)
def get_chat_route(chat_id: str, user=Depends(get_current_user)):
    try:
        return ChatResponse.model_validate(get_chat(chat_id=chat_id, user=user))
    except ChatError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.patch("/{chat_id}", response_model=ChatResponse)
def rename_chat_route(chat_id: str, body: RenameChatRequest, user=Depends(get_current_user)):
    try:
        return ChatResponse.model_validate(rename_chat(chat_id=chat_id, user=user, title=body.title))
    except ChatError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.delete("/{chat_id}")
def delete_chat_route(chat_id: str, user=Depends(get_current_user)):
    try:
        delete_chat(chat_id=chat_id, user=user)
        return {"detail": "Chat deleted"}
    except ChatError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


# ── MESSAGES ───────────────────────────────────────────

@router.get("/{chat_id}/messages", response_model=list[MessageResponse])
def list_messages(chat_id: str, user=Depends(get_current_user)):
    try:
        messages = get_messages(chat_id=chat_id, user=user)
        return [_build_message_response(m) for m in messages]
    except ChatError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.post("/{chat_id}/messages")
def send_message_route(
    chat_id: str,
    content: str = Form(...),
    file_ids: Optional[str] = None,        # comma-separated UUIDs for mentioned files
    uploads: list[UploadFile] = File([]),  # new file uploads
    user=Depends(get_current_user),
):
    try:
        # parse comma-separated file_ids query param
        parsed_file_ids = []
        if file_ids:
            parsed_file_ids = [uuid.UUID(fid.strip()) for fid in file_ids.split(",")]

        # save any newly uploaded files first
        uploaded_files = []
        for upload in uploads:
            file = create_file(
                owner=user,
                upload=upload,
                title=upload.filename or "Untitled",
            )
            uploaded_files.append(file)

        user_msg, assistant_msg = send_message(
            chat_id=chat_id,
            user=user,
            content=content,
            file_ids=parsed_file_ids,
            uploaded_files=uploaded_files,
        )

        return {
            "user_message": _build_message_response(user_msg),
            "assistant_message": _build_message_response(assistant_msg),
        }

    except ChatError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.delete("/{chat_id}/messages/{message_id}")
def delete_message_route(chat_id: str, message_id: str, user=Depends(get_current_user)):
    try:
        delete_message(message_id=message_id, user=user)
        return {"detail": "Message deleted"}
    except ChatError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))