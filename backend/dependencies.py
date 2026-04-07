from fastapi import Cookie, Depends, HTTPException
from django.contrib.sessions.backends.db import SessionStore
from apps.users.models import User, UserStatus, UserRole


def get_current_user(sessionid: str = Cookie(None)) -> User:
    if not sessionid:
        raise HTTPException(status_code=401, detail="Not authenticated")

    store = SessionStore(sessionid)
    if not store.exists(sessionid):
        raise HTTPException(status_code=401, detail="Session expired")

    user_id = store.get("_auth_user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        user = User.objects.get(pk=user_id, status=UserStatus.ACTIVE)
    except User.DoesNotExist:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    return user


def require_role(*roles: UserRole):
    def check(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Forbidden")
        return user
    return check