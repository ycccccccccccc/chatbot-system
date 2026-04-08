from django.core.files.base import ContentFile
from django.db import models as q
from .models import UserFile, FileAccess, FileStatus


class FileError(Exception):
    pass


class PermissionError(Exception):
    pass


# ── FILE CRUD ──────────────────────────────────────────

def get_accessible_files(user):
    group_ids = user.group_memberships.values_list("group_id", flat=True)

    return UserFile.objects.filter(
        q.Q(owner=user) |
        q.Q(access_grants__user=user) |
        q.Q(access_grants__group_id__in=group_ids)
    ).filter(status=FileStatus.READY).distinct().order_by("-created_at")


def get_file(file_id, user):
    try:
        file = UserFile.objects.get(id=file_id)
    except UserFile.DoesNotExist:
        raise FileError("File not found")

    if not _can_access(file, user):
        raise PermissionError("You do not have access to this file")

    return file

def create_file(owner, upload, title):
    contents = upload.file.read()

    django_file = ContentFile(contents, name=upload.filename or title)

    file = UserFile.objects.create(
        title=title,
        mime_type=upload.content_type or "",
        size_bytes=len(contents),
        owner=owner,
        status=FileStatus.PENDING,
    )

    file.file.save(upload.filename or title, django_file, save=True)

    from workers.tasks import ingest_file_task
    ingest_file_task.delay(str(file.id))

    return file

def rename_file(file_id, user, title):
    file = get_file(file_id, user)
    _require_owner(file, user)

    file.title = title
    file.save()
    return file


def delete_file(file_id, user):
    file = get_file(file_id, user)
    _require_owner(file, user)

    file.file.delete(save=False)   # delete from storage
    file.delete()                  # delete from db


# ── ACCESS ─────────────────────────────────────────────

def get_file_access(file_id, user):
    file = get_file(file_id, user)
    _require_owner(file, user)
    return FileAccess.objects.filter(file=file).select_related("group", "user", "granted_by")


def share_file(file_id, granted_by, group_id=None, user_id=None):
    file = get_file(file_id, granted_by)
    _require_owner(file, granted_by)

    # check already shared
    if group_id and FileAccess.objects.filter(file=file, group_id=group_id).exists():
        raise FileError("File already shared with this group")
    if user_id and FileAccess.objects.filter(file=file, user_id=user_id).exists():
        raise FileError("File already shared with this user")

    # cannot share with yourself
    if user_id and str(user_id) == str(granted_by.id):
        raise FileError("Cannot share a file with yourself")

    return FileAccess.objects.create(
        file=file,
        group_id=group_id,
        user_id=user_id,
        granted_by=granted_by,
    )


def revoke_file_access(file_id, access_id, user):
    file = get_file(file_id, user)
    _require_owner(file, user)

    try:
        access = FileAccess.objects.get(id=access_id, file=file)
    except FileAccess.DoesNotExist:
        raise FileError("Access record not found")

    access.delete()


# ── INTERNAL ───────────────────────────────────────────

def _can_access(file, user):
    if file.owner == user:
        return True

    group_ids = user.group_memberships.values_list("group_id", flat=True)

    return FileAccess.objects.filter(
        q.Q(file=file) &
        (
            q.Q(user=user) |
            q.Q(group_id__in=group_ids)
        )
    ).exists()


def _require_owner(file, user):
    if file.owner != user:
        raise PermissionError("Only the file owner can perform this action")