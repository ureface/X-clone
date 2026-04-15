import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from typing import List

from app.core.database import get_db
from app.core.redis import redis_client
from app.api.dependencies import get_current_user
from app.crud import like as like_crud
from app.crud import post as post_crud
from app.crud import bookmark as bookmark_crud
from app.schemas.post import PostResponse
from app.models.user import User
from app.models.post import Post
from app.models.follow import Follow
from app.utils.exceptions import NotFoundException


router = APIRouter()


@router.get("/", response_model=List[PostResponse])
async def get_feed(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cache_key = f"feed:{current_user.id}"

    cached = await redis_client.get(cache_key)
    if cached:
        return json.loads(cached)

    following_ids = db.query(Follow.followed_id)\
    .filter(Follow.follower_id == current_user.id)\
    .all()

    following_ids = [fid[0] for fid in following_ids]
    following_ids.append(current_user.id)
    if not following_ids:
        return []

    posts = db.query(Post)\
        .options(
            joinedload(Post.author),
            joinedload(Post.post_images),
            joinedload(Post.original_post).joinedload(Post.author),
            joinedload(Post.original_post).joinedload(Post.post_images),
        )\
        .filter(Post.author_id.in_(following_ids))\
        .order_by(desc(Post.created_at))\
        .offset(skip)\
        .limit(limit)\
        .all()

    response = []
    for post in posts:
        like_count = post_crud.get_post_like_count(db, post.id)
        is_liked = post_crud.is_post_liked_by_user(db, post.id, current_user.id)
        is_bookmarked = bookmark_crud.is_bookmarked(db, current_user.id, post.id)
        is_retweeted = post_crud.is_post_retweeted_by_user(db, post.id, current_user.id)

        post_data = {
            "id": post.id,
            "content": post.content,
            "author_id": post.author_id,
            "images": [img.image_url for img in post.post_images],
            "author": post.author,
            "likes_count": like_count,
            "created_at": post.created_at,
            "is_liked": is_liked,
            "original_post_id": post.original_post_id,
            "original_post": None,
            "is_bookmarked": is_bookmarked,
            "is_retweeted": is_retweeted
        }

        if post.original_post:
            orig_like_count = post_crud.get_post_like_count(db, post.original_post.id)
            orig_is_liked = post_crud.is_post_liked_by_user(db, post.original_post.id, current_user.id)

            post_data["original_post"] = {
                "id": post.original_post.id,
                "content": post.original_post.content,
                "author_id": post.original_post.author_id,
                "images": [img.image_url for img in post.original_post.post_images],
                "author": post.original_post.author,
                "likes_count": orig_like_count,
                "created_at": post.original_post.created_at,
                "is_liked": orig_is_liked,
                "original_post_id": None,
                "original_post": None
            }

        response.append(post_data)
    try:
        await redis_client.setex(cache_key, 60, json.dumps(response, default=str))
    except Exception as e:
        print(f"Redis cache set failed: {e}")

    return response
