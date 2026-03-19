from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

from app.schemas.user import UserResponse

class PostBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=280)

class PostCreate(PostBase):
    image_url: Optional[str] = None
    pass


class PostResponse(PostBase):
    id: int
    author_id: int
    author: UserResponse
    likes_count: int = 0
    created_at: datetime
    is_liked: bool = False
    original_post_id: Optional[int] = None
    image_url: Optional[str] = None
    is_retweeted_by_me: bool = False
    is_retweet: bool = False
    original_post: Optional['PostResponse'] = None

    class Config:
        from_attributes = True

class PostRetweet(PostBase):
    original_post_id: int
