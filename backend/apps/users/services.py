from django.contrib.auth import authenticate
from django.contrib.auth.hashers import make_password
from .models import User, UserStatus, UserRole


class AuthError(Exception):
    pass


class PermissionError(Exception):
    pass


def register_user(email: str, username: str, password: str) -> User:
    if User.objects.filter(email=email).exists():
        raise AuthError("Email already registered")
    if User.objects.filter(username=username).exists():
        raise AuthError("Username already taken")

    user = User.objects.create(
        email=email,
        username=username,
        password=make_password(password),
        status=UserStatus.ACTIVE,
    )
    return user


def login_user(email: str, password: str) -> User:
    user = authenticate(username=email, password=password)
    if not user:
        raise AuthError("Invalid email or password")
    if user.status == UserStatus.SUSPENDED:
        raise AuthError("Account suspended")
    if user.status == UserStatus.DELETED:
        raise AuthError("Account not found")
    return user


def get_user_list():
    return User.objects.exclude(
        status=UserStatus.DELETED
    ).order_by("-created_at")


def update_me(user: User, timezone: str = None, username: str = None) -> User:
    if timezone:
        user.timezone = timezone
    if username:
        if User.objects.exclude(pk=user.pk).filter(username=username).exists():
            raise AuthError("Username already taken")
        user.username = username
    user.save()
    return user


def update_user_status(target_id: str, status: str) -> User:
    try:
        user = User.objects.get(id=target_id)
    except User.DoesNotExist:
        raise AuthError("User not found")

    if status not in UserStatus.values:
        raise AuthError(f"Invalid status: {status}")

    user.status = status
    user.save()

    if status in (UserStatus.SUSPENDED, UserStatus.DELETED):
        revoke_all_sessions(user)

    return user


def update_user_role(target_id: str, role: str) -> User:
    try:
        user = User.objects.get(id=target_id)
    except User.DoesNotExist:
        raise AuthError("User not found")

    if role not in UserRole.values:
        raise AuthError(f"Invalid role: {role}")

    user.role = role
    user.save()
    return user


def soft_delete_user(target_id: str) -> None:
    try:
        user = User.objects.get(id=target_id)
    except User.DoesNotExist:
        raise AuthError("User not found")

    user.status = UserStatus.DELETED
    user.username = f"deleted_{user.pk}"   # free up the username
    user.email = f"deleted_{user.pk}@deleted.invalid"  # free up the email
    user.save()
    revoke_all_sessions(user)


def revoke_all_sessions(user: User) -> None:
    from django.contrib.sessions.models import Session
    from django.utils import timezone

    active = Session.objects.filter(expire_date__gte=timezone.now())
    for session in active:
        data = session.get_decoded()
        if str(data.get("_auth_user_id")) == str(user.pk):
            session.delete()