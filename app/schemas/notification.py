from pydantic import BaseModel, ConfigDict
from datetime import datetime

from app.models.notification import NotificationType
from app.schemas.user import UserResponse

class NotificationsBase(BaseModel):
    id: int
    type: NotificationType
    author_id: int
    user_id: int
    post_id: int | None = None

class NotificationCreate(BaseModel):
    type: NotificationType
    author_id: int
    user_id: int
    post_id: int | None = None

class NotificationResponse(NotificationsBase):
    is_read: bool
    created_at: datetime
    actor: UserResponse

    model_config = ConfigDict(from_attributes=True)
