from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.schemas.comment import CommentCreate, CommentResponse
from app.crud import post as post_crud
from app.crud import comment as comment_crud
from app.models.user import User
from app.utils.exceptions import NotFoundException
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationCreate
from app.models.notification import NotificationType


router = APIRouter()


@router.post("/posts/{post_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: int,
    comment_data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = post_crud.get_post_by_id(db, post_id)
    if not post:
        raise NotFoundException("Post")

    comment = comment_crud.create_comment(db, comment_data.content, current_user.id, post_id)

    notification_crud.create_notification(db, NotificationCreate(
        type=NotificationType.comment,
        author_id=current_user.id,
        user_id=int(post.author_id),
        post_id=post_id
    ))

    return comment


@router.get("/posts/{post_id}/comments", response_model=List[CommentResponse])
def  get_comments_by_post(
    post_id: int,
    db: Session = Depends(get_db)
):
   comments = comment_crud.get_comments_by_post(db, post_id)
   return comments

@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = comment_crud.delete_comment(db, comment_id, current_user.id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can only delete your own comments"
        )
    return None
