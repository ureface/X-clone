from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.concurrency import run_in_threadpool
from app.core.redis import redis_client
from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.crud import like as like_crud
from app.crud import post as post_crud
from app.models.user import User
from app.utils.exceptions import NotFoundException
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationCreate
from app.models.notification import NotificationType


router = APIRouter()


@router.post("/posts/{post_id}/like", status_code=status.HTTP_201_CREATED)
async def like_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = await run_in_threadpool(post_crud.get_post_by_id, db, post_id)
    if not post:
        raise NotFoundException("Post")
    author_id = post.author_id

    like = await run_in_threadpool(like_crud.like_post, db, current_user.id, post_id)
    if not like:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already liked this post"
        )

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)
    await run_in_threadpool(
        notification_crud.create_notification,
        db,
        NotificationCreate(type=NotificationType.like, author_id=current_user.id, user_id=author_id, post_id=post_id),
    )

    return {"message": "Post liked successfully"}

@router.delete("/posts/{post_id}/like", status_code=status.HTTP_204_NO_CONTENT)
async def unlike_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = await run_in_threadpool(like_crud.unlike_post, db, current_user.id, post_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have not liked this post"
        )

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)

    return None
