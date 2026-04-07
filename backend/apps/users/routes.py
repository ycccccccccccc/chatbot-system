from fastapi import APIRouter, Depends, HTTPException, Request, Response
from django.contrib.sessions.backends.db import SessionStore
from asgiref.sync import sync_to_async
from .schemas import (
    RegisterRequest, LoginRequest, UpdateMeRequest,
    UpdateStatusRequest, UpdateRoleRequest, UserResponse,
)
from .services import (
    register_user, login_user, update_me,
    update_user_status, update_user_role,
    soft_delete_user, get_user_list, AuthError,
)
from dependencies import get_current_user, require_role
from .models import UserRole

auth_router = APIRouter(prefix="/api/auth", tags=["auth"])
users_router = APIRouter(prefix="/api/users", tags=["users"])

urlpatterns = []


# ── AUTH ──────────────────────────────────────────────
@auth_router.post(
    "/register",
    response_model=UserResponse,
    summary="Register a new account",
    description="Creates a new user account with ACTIVE status.",
    responses={
        400: {"description": "Email or username already taken"},
    },
)
def register(body: RegisterRequest):
    try:
        user = register_user(
            email=body.email,
            username=body.username,
            password=body.password,
        )
        return UserResponse.model_validate(user)
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))


@auth_router.post("/login", response_model=UserResponse)
def login(body: LoginRequest, response: Response):
    try:
        user = login_user(email=body.email, password=body.password)
    except AuthError as e:
        raise HTTPException(status_code=401, detail=str(e))

    store = SessionStore()
    store["_auth_user_id"] = str(user.pk)
    store["_auth_user_backend"] = "django.contrib.auth.backends.ModelBackend"
    store.create()

    response.set_cookie(
        key="sessionid",
        value=store.session_key,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=3600,
    )
    return UserResponse.model_validate(user)


@auth_router.post("/logout")
def logout(request: Request, response: Response, user=Depends(get_current_user)):
    sessionid = request.cookies.get("sessionid")
    if sessionid:
        store = SessionStore(sessionid)
        store.delete()

    response.delete_cookie("sessionid")
    return {"detail": "Logged out"}


# ── USERS ─────────────────────────────────────────────
@users_router.get("/me", response_model=UserResponse)
def get_me(user=Depends(get_current_user)):
    return UserResponse.model_validate(user)


@users_router.patch("/me", response_model=UserResponse)
def patch_me(body: UpdateMeRequest, user=Depends(get_current_user)):
    try:
        updated = update_me(
            user=user,
            timezone=body.timezone,
            username=body.username,
        )
        return UserResponse.model_validate(updated)
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))


@users_router.patch("/{user_id}/status", response_model=UserResponse)
def patch_status(
    user_id: str,
    body: UpdateStatusRequest,
    user=Depends(require_role(UserRole.ADMIN)),
):
    try:
        updated = update_user_status(target_id=user_id, status=body.status)
        return UserResponse.model_validate(updated)
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))


@users_router.patch("/{user_id}/role", response_model=UserResponse)
def patch_role(
    user_id: str,
    body: UpdateRoleRequest,
    user=Depends(require_role(UserRole.ADMIN)),
):
    try:
        updated = update_user_role(target_id=user_id, role=body.role)
        return UserResponse.model_validate(updated)
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))


@users_router.delete("/{user_id}")
def delete_user(
    user_id: str,
    user=Depends(require_role(UserRole.ADMIN)),
):
    try:
        soft_delete_user(target_id=user_id)
        return {"detail": "User deleted"}
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))