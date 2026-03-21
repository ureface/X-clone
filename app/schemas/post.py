from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List

from app.schemas.user import UserResponse

class PostBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=280)

class PostCreate(PostBase):
    images: List[str] = []
    pass

class PostImageResponse(BaseModel):
    image_url: str

class PostResponse(PostBase):
    id: int
    author_id: int
    author: UserResponse
    likes_count: int = 0
    created_at: datetime
    is_liked: bool = False
    is_bookmarked: bool = False
    original_post_id: Optional[int] = None
    images: List[str] = []
    is_retweeted_by_me: bool = False
    is_retweet: bool = False
    original_post: Optional['PostResponse'] = None

    class Config:
        from_attributes = True

class PostRetweet(PostBase):
    original_post_id: int
