from fastapi import HTTPException, status
from typing import Optional, List
from datetime import datetime

from sqlalchemy import or_, and_, update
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
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="post_id is required for this notification type"
        )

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

def get_notification_by_id(db: Session, notification_id: int) -> Optional[Notification]:
    return db.query(Notification).filter(Notification.id == notification_id).first()

def get_user_notifications(db: Session, user_id: int, limit: int =20, cursor: Optional[tuple[datetime, int]] = None) -> List[Notification]:
    query = db.query(Notification).filter(Notification.user_id == user_id)

    if cursor:
        cursor_time, cursor_id = cursor

        query = query.filter(
            or_(
                Notification.created_at < cursor_time,
                and_(
                    Notification.created_at == cursor_time,
                    Notification.id < cursor_id
                )
            )
        )

    return (
        query
        .order_by(Notification.created_at.desc(), Notification.id.desc())
        .limit(limit)
        .all()
    )

def mark_as_read(db: Session, notification: Notification | None) -> None:
    if notification is None:
        return

    if notification.is_read:
        return

    notification.is_read = True
    db.commit()

def mark_all_as_read(db: Session, user_id: int) -> int:
    stmt = (
        update(Notification)
        .where(
            Notification.user_id == user_id,
            Notification.is_read == False
        )
        .values(is_read=True)
    )
    result = db.execute(stmt)
    db.commit()

    return result.rowcount or 0

def get_unread_count(db: Session, user_id: int) -> int:
    unread = (db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.is_read.is_(False))
    ).count()

    return unread
