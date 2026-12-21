import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import desc, func
from typing import List
from fastapi.concurrency import run_in_threadpool
from app.core.database import get_db
from app.core.redis import redis_client
from app.api.dependencies import get_current_user
from app.schemas.post import PostResponse
from app.crud import post as post_crud
from app.models.user import User
from app.models.post import Post
from app.models.follow import Follow
from app.models.like import Like
from app.models.bookmark import Bookmark


router = APIRouter()


def get_feed_from_db(
    db: Session,
    current_user: User,
    skip: int,
    limit: int,
):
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

    return post_crud.build_post_responses(
        db, posts, current_user
    )


@router.get("/", response_model=List[PostResponse])
async def get_feed(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le =100),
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
