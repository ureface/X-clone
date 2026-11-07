from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class AIMessageBase(BaseModel):
    content: str

class AIMessageCreate(AIMessageBase):
    content: str = Field(..., min_length=1, max_length=500)

class AIMessageResponse(AIMessageBase):
    id: int
    ai_chat_id: int
    is_from_ai: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
