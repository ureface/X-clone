import os
from celery import Celery

celery_app = Celery(
    "xclone_worker",
    broker=os.getenv("CELERY_BROKER_URL", "redis://redis:6379/0"),
    backend=os.getenv("CELERY_RESULT_BACKEND", "redis://redis:6379/0"),
    include=["app.utils.email"]
)

celery_app.conf.update(
    task_serialize="json",
    accept_content=["json"],
    result_serialize="json",
    timezone="UTC",
    enable_utc=True,
    task_ignore_result=True,
    broker_connection_retry_on_startup=True
)
