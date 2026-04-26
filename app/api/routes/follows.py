from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.schemas.follow import FollowResponse, FollowersResponse, FollowingResponse
from app.crud import follow as follow_crud
from app.crud import user as user_crud
from app.models.user import User
from app.utils.exceptions import NotFoundException
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationCreate
from app.models.notification import NotificationType


router = APIRouter()


@router.post("/{username}", response_model=FollowResponse, status_code=status.HTTP_201_CREATED)
def follow_user(
    username: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_to_follow = user_crud.get_user_by_username(db, username)

    if not user_to_follow:
        raise NotFoundException("User")

    if user_to_follow.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot follow yourself"
        )

    follow = follow_crud.follow_user(db, current_user.id, user_to_follow.id)

    if not follow:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are already following this user"
        )

    return follow

@router.delete("/{username}", status_code=status.HTTP_204_NO_CONTENT)
def unfollow_user(
    username: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_to_unfollow = user_crud.get_user_by_username(db, username)
    if not user_to_unfollow:
        raise NotFoundException("User")

    success = follow_crud.unfollow_user(db, current_user.id, user_to_unfollow.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are not following this user"
        )

    return None


@router.get("/{username}/followers", response_model=FollowersResponse)
def get_user_followers(
    username: str,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)

    if not user:
        raise NotFoundException("User")

    followers = follow_crud.get_followers(db, user.id)

    return {
        "followers": followers,
        "count": len(followers)
    }


@router.get("/{username}/following", response_model=FollowingResponse)
def get_user_following(
    username: str,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)

    if not user:
        raise NotFoundException("User")

    following = follow_crud.get_following(db, user.id)

    notification_crud.create_notification(db, NotificationCreate(
        type=NotificationType.follow,
        author_id=current_user.id,
        user_id=int(user_to_follow.id),
        post_id=None
    ))

    return {
        "following": following,
        "count": len(following)
    }
