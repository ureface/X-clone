from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import List
from app.schemas.ai_message import AIMessageResponse


class AIChatResponse(BaseModel):
    id: int
    user_id: int
    created_at: datetime
    messages: List[AIMessageResponse] = []
    model_config = ConfigDict(from_attributes=True)
