import uuid
from django.db import models
from django.conf import settings


class Chat(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255, blank=True, default="")
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="chats",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title or 'Untitled'} ({self.owner.email})"


class Message(models.Model):

    class Role(models.TextChoices):
        USER = "user", "User"
        ASSISTANT = "assistant", "Assistant"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    chat = models.ForeignKey(
        Chat,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
    )
    content = models.TextField()
    files = models.ManyToManyField(
        "files.UserFile",
        through="MessageFile",
        related_name="messages",
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"[{self.role}] {self.chat.title} — {self.created_at}"


class MessageFile(models.Model):
    """
    Through table for Message <-> UserFile.
    Tracks whether the file was freshly uploaded with this
    message or just mentioned from existing uploads.
    """

    class AttachmentType(models.TextChoices):
        UPLOADED = "uploaded", "Uploaded" 
        MENTIONED = "mentioned", "Mentioned"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    message = models.ForeignKey(
        Message,
        on_delete=models.CASCADE,
        related_name="message_files",
    )
    file = models.ForeignKey(
        "files.UserFile",
        on_delete=models.PROTECT,
        related_name="message_files",
    )
    attachment_type = models.CharField(
        max_length=20,
        choices=AttachmentType.choices,
        default=AttachmentType.MENTIONED,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("message", "file")

    def __str__(self):
        return f"{self.file.title} → {self.message.id} ({self.attachment_type})"