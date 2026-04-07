import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from celery import Celery
from apps.files.models import UserFile, FileStatus

redis_host = os.getenv("REDIS_HOST", "redis")
redis_port = os.getenv("REDIS_PORT", "6379")
redis_db = os.getenv("REDIS_DB", "0")

app = Celery(
    "chatbot",
    broker=f"redis://{redis_host}:{redis_port}/{redis_db}",
)


@app.task
def ingest_file_task(file_id: str):
    from rag.ingest import ingest_file

    try:
        file = UserFile.objects.get(id=file_id)
        file.status = FileStatus.PROCESSING
        file.save()

        group_ids = list(
            file.access_grants.filter(group__isnull=False)
            .values_list("group_id", flat=True)
        )

        ingest_file(
            file_path=file.file.path,
            file_id=str(file.id),
            owner_id=str(file.owner.id),
            group_ids=[str(g) for g in group_ids],
        )

        file.status = FileStatus.READY
        file.save()

    except Exception as e:
        file.status = FileStatus.FAILED
        file.save()
        raise e