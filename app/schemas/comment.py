from app.schemas.post import PostResponse
from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime

from app.schemas.user import UserResponse


class CommentBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)


class CommentCreate(CommentBase):
    pass


class CommentResponse(CommentBase):
    id: int
    post_id: int
    author_id: int
    author: UserResponse
    post: PostResponse
    created_at: datetime

    class Config:
        from_attributes = True
