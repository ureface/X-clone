from typing import List
from app.schemas.post import PostResponse
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy  import func
from fastapi.concurrency import run_in_threadpool
from app.core.redis import redis_client
from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.crud import bookmark as bookmark_crud
from app.crud import post as post_crud
from app.models.user import User
from app.models import Like
from app.utils.exceptions import NotFoundException


router = APIRouter()


@router.post("/posts/{post_id}/bookmark", status_code=status.HTTP_201_CREATED)
async def bookmark_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = await run_in_threadpool(post_crud.get_post_by_id, db, post_id)
    if not post:
        raise NotFoundException("Post")

    bookmark = await run_in_threadpool(bookmark_crud.bookmark_post, db, current_user.id, post_id)
    if bookmark is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to bookmark post"
        )

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)

    return {"message": "Post bookmarked successfully"}

@router.delete("/posts/{post_id}/bookmark", status_code=status.HTTP_204_NO_CONTENT)
async def unbookmark_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = await run_in_threadpool(bookmark_crud.unbookmark_post, db, current_user.id, post_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to unbookmark post"
        )

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)

    return None

@router.get("/bookmarks", response_model=List[PostResponse])
def get_bookmarks(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    bookmarks = bookmark_crud.get_user_bookmarks(db, current_user.id, skip, limit)


    post_ids = {post.id for post in bookmarks}
    like_counts = dict(
        db.query(Like.post_id, func.count(Like.id))
        .filter(Like.post_id.in_(post_ids))
        .group_by(Like.post_id)
        .all()
    )

    liked = {
        pid for (pid,) in db.query(Like.post_id)
        .filter(
            Like.user_id == current_user.id,
            Like.post_id.in_(post_ids)
        ).all()
    }

    response = []

    for post in bookmarks:
        response.append({
            "id": post.id,
            "content": post.content,
            "author_id": post.author_id,
            "images": [img.image_url for img in post.post_images],
            "author": post.author,
            "likes_count": like_counts.get(post.id, 0),
            "created_at": post.created_at,
            "is_liked": post.id in liked,
            "is_bookmarked": True
        })

    return response
