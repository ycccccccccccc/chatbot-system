from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from dependencies import get_current_user
from .schemas import (
    RenameFileRequest, ShareFileRequest,
    FileResponse, FileAccessResponse,
)
from .services import (
    get_accessible_files, get_file, create_file,
    rename_file, delete_file,
    get_file_access, share_file, revoke_file_access,
    FileError, PermissionError,
)

files_router = APIRouter(prefix="/api/files", tags=["files"])


# ── FILES ──────────────────────────────────────────────

@files_router.get("/", response_model=list[FileResponse])
def list_files(user=Depends(get_current_user)):
    return [FileResponse.model_validate(f) for f in get_accessible_files(user)]


@files_router.post("/", response_model=FileResponse)
def upload_file(
    title: str,
    file: UploadFile = File(...),
    user=Depends(get_current_user),
):
    try:
        created = create_file(owner=user, upload=file, title=title)
        return FileResponse.model_validate(created)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@files_router.get("/{file_id}", response_model=FileResponse)
def get_file_route(file_id: str, user=Depends(get_current_user)):
    try:
        return FileResponse.model_validate(get_file(file_id=file_id, user=user))
    except FileError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@files_router.patch("/{file_id}", response_model=FileResponse)
def rename_file_route(file_id: str, body: RenameFileRequest, user=Depends(get_current_user)):
    try:
        return FileResponse.model_validate(rename_file(file_id=file_id, user=user, title=body.title))
    except FileError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@files_router.delete("/{file_id}")
def delete_file_route(file_id: str, user=Depends(get_current_user)):
    try:
        delete_file(file_id=file_id, user=user)
        return {"detail": "File deleted"}
    except FileError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


# ── ACCESS ─────────────────────────────────────────────

@files_router.get("/{file_id}/access", response_model=list[FileAccessResponse])
def list_access(file_id: str, user=Depends(get_current_user)):
    try:
        return [FileAccessResponse.model_validate(a) for a in get_file_access(file_id=file_id, user=user)]
    except FileError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@files_router.post("/{file_id}/access", response_model=FileAccessResponse)
def share_file_route(file_id: str, body: ShareFileRequest, user=Depends(get_current_user)):
    try:
        access = share_file(
            file_id=file_id,
            granted_by=user,
            group_id=str(body.group_id) if body.group_id else None,
            user_id=str(body.user_id) if body.user_id else None,
        )
        return FileAccessResponse.model_validate(access)
    except FileError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@files_router.delete("/{file_id}/access/{access_id}")
def revoke_access_route(file_id: str, access_id: str, user=Depends(get_current_user)):
    try:
        revoke_file_access(file_id=file_id, access_id=access_id, user=user)
        return {"detail": "Access revoked"}
    except FileError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))