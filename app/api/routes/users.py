import uuid, os, asyncio, shutil
from app.schemas.comment import CommentResponse
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.schemas.user import UserResponse, UserUpdate, UserProfile
from app.schemas.post import PostResponse
from app.schemas.comment import CommentResponse
from app.crud import user as user_crud
from app.crud import comment as comment_crud
from app.crud import post as post_crud
from app.crud import like as like_crud
from app.crud import follow as follow_crud
from app.api.dependencies import get_current_user_optional
from app.crud import bookmark as bookmark_crud
from app.models import Like, Bookmark
from app.models.user import User
from app.utils.exceptions import NotFoundException


router = APIRouter()


@router.get("/me", response_model=UserProfile)
def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    stats = user_crud.get_user_stats(db, current_user.id)

    user_dict={
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "full_name": current_user.full_name,
        "bio": current_user.bio,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "profile_image_url": current_user.profile_image_url,
        "followers_count": stats["followers_count"],
        "following_count": stats["following_count"],
        "posts_count": stats["posts_count"]
    }

    return user_dict

@router.get("/search", response_model=List[UserResponse])
def search_users(
    q: str = Query(..., min_length=1, max_length=50),
    db: Session = Depends(get_db)
):
    return user_crud.search_users(db, q)

@router.get("/{username}", response_model=UserProfile)
def get_user_by_username(
    username: str,
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)

    if not user:
        raise NotFoundException("User")

    stats = user_crud.get_user_stats(db, user.id)
    is_following = False
    if current_user:
        is_following = follow_crud.is_following(db, current_user.id, user.id)

    user_dict={
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name,
        "bio": user.bio,
        "is_active": user.is_active,
        "is_following": is_following,
        "created_at": user.created_at,
        "profile_image_url": user.profile_image_url,
        "followers_count": stats["followers_count"],
        "following_count": stats["following_count"],
        "posts_count": stats["posts_count"]
    }

    return user_dict

@router.get("/{username}/retweets", response_model=List[PostResponse])
def get_user_retweets(
    username: str,
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)

    if not user:
        raise NotFoundException("User")

    retweets = post_crud.get_posts_by_user(db, user.id)

    valid_retweets = [
        retweet for retweet in retweets
        if retweet.original_post
    ]

    original_ids = {
        retweet.original_post.id
        for retweet in valid_retweets
    }

    like_counts = dict(
        db.query(Like.post_id, func.count(Like.id))
        .filter(Like.post_id.in_(original_ids))
        .group_by(Like.post_id)
        .all()
    )

    liked = set()
    bookmarked = set()

    if current_user and original_ids:
        liked = {
            pid for (pid,) in db.query(Like.post_id)
            .filter(
                Like.user_id == current_user.id,
                Like.post_id.in_(original_ids)
            ).all()
        }

        bookmarked = {
            pid for (pid,) in db.query(Bookmark.post_id)
            .filter(
                Bookmark.user_id == current_user.id,
                Bookmark.post_id.in_(original_ids)
            ).all()
        }

    response = []

    for retweet in valid_retweets:
        original = retweet.original_post

        is_liked = original.id in liked
        is_bookmarked = original.id in bookmarked
        like_count = like_counts.get(original.id, 0)

        response.append({
            "id": retweet.id,
            "content": retweet.content,
            "author_id": retweet.author_id,
            "images": [],
            "author": retweet.author,
            "likes_count": 0,
            "created_at": retweet.created_at,
            "is_liked": False,
            "is_bookmarked": False,
            "is_retweeted_by_me": True,
            "original_post_id": original.id,
            "original_post": {
                "id": original.id,
                "content": original.content,
                "author_id": original.author_id,
                "images": [
                    img.image_url for img in original.post_images
                ],
                "author": original.author,
                "likes_count": like_count,
                "created_at": original.created_at,
                "is_liked": is_liked,
                "is_bookmarked": is_bookmarked,
                "is_retweeted_by_me": True,
                "original_post_id": None,
                "original_post": None
            }
        })

    return response

@router.get("/{username}/replies", response_model=List[CommentResponse])
def get_user_replies(
    username: str,
    db: Session = Depends(get_db)
):
  user = user_crud.get_user_by_username(db, username)

  if not user:
      raise NotFoundException("User")

  replies = comment_crud.get_comments_by_user(db, user.id)

  return replies

@router.get("/{username}/likes", response_model=List[PostResponse])
def get_user_likes(
    username: str,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)

    if not user:
        raise NotFoundException("User")

    likes = like_crud.get_likes_by_user(db, user.id)

    response = []
    for like in likes:
        post = like.post
        like_count = post_crud.get_post_like_count(db, post.id)
        is_liked = post_crud.is_post_liked_by_user(db, post.id, user.id)

        response.append({
            "id": post.id,
            "content": post.content,
            "author_id": post.author_id,
            "images": [img.image_url for img in post.post_images],
            "author": post.author,
            "likes_count": like_count,
            "created_at": post.created_at,
            "is_liked": is_liked,
        })

    return response

@router.post("/me/avatar", response_model=UserProfile)
async def update_current_user_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

    extension = os.path.splitext(file.filename or "")[1].lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Invalid file extension")

    os.makedirs("media/avatars", exist_ok=True)
    filepath = f"media/avatars/{uuid.uuid4().hex}{extension}"
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    image_url = f"http://localhost:8000/{filepath}"
    upgrade_avatar = user_crud.update_user_avatar(db, current_user.id, image_url)

    if not upgrade_avatar:
        raise NotFoundException("User")

    stats = user_crud.get_user_stats(db, current_user.id)
    return {**upgrade_avatar.__dict__, **stats}

@router.patch("/me", response_model=UserProfile)
def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated_user = user_crud.update_user(db, current_user.id, user_update)

    if not updated_user:
        raise NotFoundException("User")

    return updated_user
