import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from typing import List

from app.core.database import get_db
from app.core.redis import redis_client
from app.api.dependencies import get_current_user
from app.crud import post as post_crud
from app.crud import bookmark as bookmark_crud
from app.schemas.post import PostResponse
from app.models.user import User
from app.models.post import Post
from app.models.follow import Follow


router = APIRouter()


@router.get("/", response_model=List[PostResponse])
async def get_feed(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cache_key = f"feed:{current_user.id}:{skip}:{limit}"

    cached = await redis_client.get(cache_key)
    if cached:
        data = json.loads(cached)
        return [PostResponse.model_validate(item) for item in data]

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
        post_data = PostResponse.model_validate(post)
        post_data.images = [img.image_url for img in post.post_images]

        if post.original_post and post_data.original_post:
            orig = post.original_post
            post_data.original_post.images = [img.image_url for img in post.original_post.post_images]

            post_data.original_post.likes_count = post_crud.get_post_like_count(db, orig.id)
            post_data.original_post.is_liked = post_crud.is_post_liked_by_user(db, orig.id, current_user.id)
            post_data.original_post.is_bookmarked = bookmark_crud.is_bookmarked(db, current_user.id, orig.id)
            post_data.original_post.is_retweeted_by_me = post_crud.is_post_retweeted_by_user(db, orig.id, current_user.id)

            post_data.likes_count =0
            post_data.is_liked = False
            post_data.is_bookmarked = False
            post_data.is_retweeted_by_me = False
        else:
            post_data.likes_count = post_crud.get_post_like_count(db, post.id)
            post_data.is_liked = post_crud.is_post_liked_by_user(db, post.id, current_user.id)
            post_data.is_bookmarked = bookmark_crud.is_bookmarked(db, current_user.id, post.id)
            post_data.is_retweeted_by_me = post_crud.is_post_retweeted_by_user(db, post.id, current_user.id)

        response.append(post_data)

    try:
        cache_data = [item.model_dump(mode="json") for item in response]
        await redis_client.setex(cache_key, 60, json.dumps(cache_data))
    except Exception as e:
        print(f"Redis cache set failed: {e}")

    return response
