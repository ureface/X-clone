from typing import Optional

from sqlalchemy.orm import Session
from app.models.notification import Notification, NotificationType
from app.schemas.notification import NotificationCreate


def create_notification(db: Session, notification: NotificationCreate) -> Optional[Notification]:
    if notification.author_id == notification.user_id:
        return None

    if notification.type in [
        NotificationType.like,
        NotificationType.comment,
        NotificationType.retweet
    ] and not notification.post_id:
        raise ValueError("post_id is required for this notification type")

    existing = db.query(Notification).filter(
        Notification.type == notification.type,
        Notification.author_id == notification.author_id,
        Notification.user_id == notification.user_id,
        Notification.post_id == notification.post_id
    ).first()

    if existing:
        return existing


    db_notification = Notification(
        type=notification.type,
        author_id=notification.author_id,
        user_id=notification.user_id,
        post_id=notification.post_id
    )

    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)

    return db_notification
