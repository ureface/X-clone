from datetime import datetime
from pydantic import BaseModel

from app.schemas.user import UserResponse


class ChatMember(BaseModel):
    chat_id: int
    user_id: int

class ChatCreate(ChatMember):
    pass

class ChatMemberResponse(ChatMember):
    user: UserResponse

    class Config:
        from_attributes = True
