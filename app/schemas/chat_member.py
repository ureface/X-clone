from pydantic import BaseModel

from app.schemas.user import UserResponse


class ChatMemberBase(BaseModel):
    chat_id: int
    user_id: int
    is_admin: bool

class ChatMemberCreate(ChatMemberBase):
    pass

class ChatMemberResponse(ChatMemberBase):
    user: UserResponse

    class Config:
        from_attributes = True
