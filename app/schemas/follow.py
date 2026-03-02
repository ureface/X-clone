from pydantic import BaseModel, Field
from datetime import datetime

from app.schemas.user import UserResponse


class FollowResponse(BaseModel):
    id: int
    follower_id: int
    followed_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class FollowersResponse(BaseModel):
    followers: list[UserResponse]
    count: int

class FollowingResponse(BaseModel):
    following: list[UserResponse]
    count: int
