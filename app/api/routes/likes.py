from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.crud import like as like_crud
from app.crud import post as post_crud
from app.models.user import User
from app.utils.exceptions import NotFoundException


router = APIRouter()


@router.post("/posts/{post_id}/like", status_code=status.HTTP_201_CREATED)
def like_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = post_crud.get_post_by_id(db, post_id)
    if not post:
        raise NotFoundException("Post")

    like = like_crud.like_post(db, current_user.id, post_id)
    if not like:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already liked this post"
        )

    return {"message": "Post liked successfully"}

@router.delete("/posts/{post_id}/like", status_code=status.HTTP_204_NO_CONTENT)
def unlike_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = like_crud.unlike_post(db, current_user.id, post_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have not liked this post"
        )

    return None
