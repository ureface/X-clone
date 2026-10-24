import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import desc, func
from typing import List
from fastapi.concurrency import run_in_threadpool

from app.core.database import get_db
from app.core.redis import redis_client
from app.api.dependencies import get_current_user
from app.schemas.post import PostResponse
from app.models.user import User
from app.models.post import Post
from app.models.follow import Follow
from app.models.like import Like
from app.models.bookmark import Bookmark


router = APIRouter()


def get_feed_from_db(db: Session, current_user: User, skip: int, limit: int):
    user_id = current_user.id

    following_ids = [
        fid for (fid,) in db.query(Follow.followed_id)
        .filter(Follow.follower_id == user_id)
        .all()
    ]
    following_ids.append(user_id)

    posts = (
        db.query(Post)
        .options(
            joinedload(Post.author),
            selectinload(Post.post_images),
            joinedload(Post.original_post).options(
                joinedload(Post.author),
                selectinload(Post.post_images),
            ),
        )
        .filter(Post.author_id.in_(following_ids))
        .order_by(desc(Post.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )

    if not posts:
        return []

    target_ids = {p.original_post.id if p.original_post else p.id for p in posts}

    like_counts = dict(
        db.query(Like.post_id, func.count(Like.id))
        .filter(Like.post_id.in_(target_ids))
        .group_by(Like.post_id)
        .all()
    )
    liked = {
        pid for (pid,) in db.query(Like.post_id)
        .filter(Like.user_id == user_id, Like.post_id.in_(target_ids))
    }
    bookmarked = {
        pid for (pid,) in db.query(Bookmark.post_id)
        .filter(Bookmark.user_id == user_id, Bookmark.post_id.in_(target_ids))
    }
    retweeted = {
        pid for (pid,) in db.query(Post.original_post_id)
        .filter(Post.author_id == user_id, Post.original_post_id.in_(target_ids))
    }

    response = []
    for post in posts:
        post_data = PostResponse.model_validate(post)
        post_data.images = [img.image_url for img in post.post_images]

        if post.original_post and post_data.original_post:
            orig = post.original_post
            inner = post_data.original_post
            inner.images = [img.image_url for img in orig.post_images]
            inner.likes_count = like_counts.get(orig.id, 0)
            inner.is_liked = orig.id in liked
            inner.is_bookmarked = orig.id in bookmarked
            inner.is_retweeted_by_me = orig.id in retweeted

            post_data.likes_count = 0
            post_data.is_liked = False
            post_data.is_bookmarked = False
            post_data.is_retweeted_by_me = False
        else:
            post_data.likes_count = like_counts.get(post.id, 0)
            post_data.is_liked = post.id in liked
            post_data.is_bookmarked = post.id in bookmarked
            post_data.is_retweeted_by_me = post.id in retweeted

        response.append(post_data)

    return response


@router.get("/", response_model=List[PostResponse])
async def get_feed(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cache_key = f"feed:{current_user.id}:{skip}:{limit}"

    cached = await redis_client.get(cache_key)
    if cached:
        return [PostResponse.model_validate(item) for item in json.loads(cached)]

    response = await run_in_threadpool(get_feed_from_db, db, current_user, skip, limit)

    try:
        cache_data = [item.model_dump(mode="json") for item in response]
        await redis_client.setex(cache_key, 60, json.dumps(cache_data))
    except Exception as e:
        print(f"Redis cache set failed: {e}")

    return response
