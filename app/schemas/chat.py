from datetime import datetime
from pydantic import BaseModel, Field
from typing import List
from app.schemas.chat_member import ChatMemberResponse
from app.schemas.message import MessageResponse


class ChatBase(BaseModel):
    pass

class ChatCreate(ChatBase):
    user_ids: List[int] = Field(...)

class ChatResponse(ChatBase):
    id: int
    created_at: datetime
    is_group: bool
    messages: List[MessageResponse]
    members: List[ChatMemberResponse]

    class Config:
        from_attributes = True
