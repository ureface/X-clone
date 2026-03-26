from pydantic import BaseModel, Field
from datetime import datetime

from app.schemas.user import UserResponse


class Message(BaseModel):
    content: str = Field(..., min_length=1, max_length=500)

class MessageCreate(Message):
    pass

class MessageResponse(Message):
    id: int
    chat_id: int
    author: UserResponse
    created_at: datetime

    class Config:
        from_attributes = True
