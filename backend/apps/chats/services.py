from .models import Chat, Message, MessageFile
from apps.files.models import UserFile, FileStatus
from apps.files.services import _can_access


class ChatError(Exception):
    pass


class PermissionError(Exception):
    pass


# ── ChatS ──────────────────────────────────────

def get_my_chats(user):
    return Chat.objects.filter(
        owner=user
    ).order_by("-updated_at")


def get_chat(chat_id, user):
    try:
        chat = Chat.objects.get(id=chat_id)
    except Chat.DoesNotExist:
        raise ChatError("Chat not found")

    if chat.owner != user:
        raise PermissionError("You do not have access to this chat")

    return chat


def create_chat(user, title=""):
    return Chat.objects.create(
        owner=user,
        title=title,
    )


def rename_chat(chat_id, user, title):
    chat = get_chat(chat_id, user)
    chat.title = title
    chat.save()
    return chat


def delete_chat(chat_id, user):
    chat = get_chat(chat_id, user)
    chat.delete()


# ── MESSAGES ───────────────────────────────────────────

def get_messages(chat_id, user):
    chat = get_chat(chat_id, user)
    return (
        Message.objects.filter(chat=chat)
        .prefetch_related("message_files__file")
        .order_by("created_at")
    )


def send_message(chat_id, user, content, file_ids=None, uploaded_files=None):
    chat = get_chat(chat_id, user)

    if not chat.title:
        chat.title = content[:60] + ("..." if len(content) > 60 else "")
        chat.save()

    mentioned = _resolve_mentioned_files(file_ids or [], user)

    user_message = Message.objects.create(
        chat=chat,
        role=Message.Role.USER,
        content=content,
    )

    for file in (uploaded_files or []):
        MessageFile.objects.create(
            message=user_message,
            file=file,
            attachment_type=MessageFile.AttachmentType.UPLOADED,
        )

    for file in mentioned:
        MessageFile.objects.create(
            message=user_message,
            file=file,
            attachment_type=MessageFile.AttachmentType.MENTIONED,
        )

    history = Message.objects.filter(chat=chat).order_by("created_at")

    assistant_content, source_files = _get_rag_response(
        chat=chat,
        user_message=content,
        context_files=list(uploaded_files or []) + mentioned,
        history=history,
    )

    assistant_message = Message.objects.create(
        chat=chat,
        role=Message.Role.ASSISTANT,
        content=assistant_content,
    )

    for file in source_files:
        MessageFile.objects.create(
            message=assistant_message,
            file=file,
            attachment_type=MessageFile.AttachmentType.MENTIONED,
        )

    return user_message, assistant_message


def delete_message(message_id, user):
    try:
        message = Message.objects.get(id=message_id)
    except Message.DoesNotExist:
        raise ChatError("Message not found")

    if message.chat.owner != user:
        raise PermissionError("You do not have access to this message")

    message.delete()


# ── INTERNAL ───────────────────────────────────────────

def _resolve_mentioned_files(file_ids, user):
    if not file_ids:
        return []

    files = []
    for file_id in file_ids:
        try:
            file = UserFile.objects.get(id=file_id, status=FileStatus.READY)
        except UserFile.DoesNotExist:
            raise ChatError(f"File {file_id} not found or not ready")

        if not _can_access(file, user):
            raise PermissionError(f"You do not have access to file {file_id}")

        files.append(file)

    return files


def _get_rag_response(chat, user_message, context_files, history):
    from rag.query import basic_chat, one_time_chat, simple_chat
    from apps.files.models import UserFile

    file_ids = [str(f.id) for f in context_files]
    owner_id = str(chat.owner.id)

    if not file_ids:
        result = simple_chat(user_message)
    elif history:
        result = basic_chat(
            message=user_message,
            history=[{"role": m.role, "content": m.content} for m in history],
            file_ids=file_ids or None,
            owner_id=owner_id,
        )
    else:
        result = one_time_chat(
            message=user_message,
            file_ids=file_ids or None,
            owner_id=owner_id,
        )

    source_files = list(
        UserFile.objects.filter(id__in=result["source_file_ids"])
    )

    return result["content"], source_files


def _build_message_response(message):
    return {
        "id": message.id,
        "role": message.role,
        "content": message.content,
        "created_at": message.created_at,
        "files": [
            {
                "file_id": mf.file.id,
                "file_title": mf.file.title,
                "attachment_type": mf.attachment_type,
            }
            for mf in message.message_files.all()
        ],
    }