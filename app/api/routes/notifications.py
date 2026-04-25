from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationResponse
from app.utils.exceptions import NotFoundException, ForbiddenException


router = APIRouter()


@router.get("/", response_model=List[NotificationResponse])
def get_user_notifications(
    limit: int = Query(20, ge=1, le=50),
    cursor_time: Optional[datetime] = Query(None),
    cursor_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cursor = (cursor_time, cursor_id) if cursor_time and cursor_id else None
    notifications = notification_crud.get_user_notifications(db, current_user.id, limit, cursor)

    return notifications

@router.get("/notifications/unread-count", response_model=int)
def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    unread_notification_count = notification_crud.get_unread_count(db, current_user.id)
    return unread_notification_count

@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notification = notification_crud.get_notification_by_id(db, notification_id)
    if not notification:
        raise NotFoundException("Notification")

    if notification.user_id != current_user.id:
        raise ForbiddenException()

    notification_crud.mark_as_read(db, notification)
    return notification

@router.patch("/read-all", response_model=int)
def mark_all_as_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return notification_crud.mark_all_as_read(db, current_user.id)
