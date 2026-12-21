import os, uuid, shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from fastapi.concurrency import run_in_threadpool
from app.core.redis import redis_client
from app.core.database import get_db
from app.api.dependencies import get_current_user, get_current_user_optional
from app.schemas.post import PostCreate, PostResponse
from app.crud import post as post_crud
from app.crud import user as user_crud
from app.crud import bookmark as bookmark_crud
from app.models.user import User
from app.models.post import Post
from app.models.post_images import PostImage
from app.utils.exceptions import NotFoundException, ForbiddenException
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationCreate
from app.models.notification import NotificationType


router = APIRouter()

# def _create_post_sync(db: Session, post_data: PostCreate, author_id: int, image_urls: list[str]) -> dict:
#     post = post_crud.create_post(db, post_data, author_id)
#     post_crud.save_post_images(db, post.id, image_urls)
#     db.refresh(post)
#     return {
#         "id": post.id,
#         "content": post.content,
#         "author_id": post.author_id,
#         "author": post.author,
#         "images": [img.image_url for img in post.post_images],
#         "likes_count": 0,
#         "created_at": post.created_at,
#         "is_liked": False,
#         "is_bookmarked": False,
#     }


def create_post_db(
    db: Session,
    post_data: PostCreate,
    user_id: int,
    image_urls: list[str],
):
    post = Post(
        content=post_data.content,
        author_id=user_id,
    )

    db.add(post)
    db.flush()

    for url in image_urls:
        image = PostImage(
            post_id=post.id,
            image_url=url,
        )
        db.add(image)

    db.commit()
    db.refresh(post)

    return post


@router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    content: str = Form(..., min_length=1, max_length=280),
    file: List[UploadFile] = File(default=[]),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

    image_urls: list[str] = []
    os.makedirs("media/posts", exist_ok=True)

    for f in file:
        ext = os.path.splitext(f.filename or "")[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail="Invalid file extension")
        path = f"media/posts/{uuid.uuid4().hex}{ext}"
        with open(path, "wb") as out:
            shutil.copyfileobj(f.file, out)
        image_urls.append(f"http://localhost:8000/{path}")

    post_data = PostCreate(content=content)
    result = await run_in_threadpool(create_post_db, db, post_data, current_user.id, image_urls)

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)

    return result

@router.get("/search", response_model=List[PostResponse])
def search_posts(
    q: str = Query(..., min_length=1, max_length=50),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    posts = post_crud.search_posts(db, q)

    response = []

    for post in posts:
        if post.original_post_id and post.original_post:
            original = post.original_post
            like_count = post_crud.get_post_like_count(db, post.id)
            is_liked = False
            is_bookmarked = False

            if current_user:
                is_liked = post_crud.is_post_liked_by_user(db, original.id, current_user.id)
                is_bookmarked = post_crud.is_post_bookmarked_by_user(db, original.id, current_user.id)

            response.append({
                "id": post.id,
                "content": post.content,
                "author_id": post.author_id,
                "images": [img.image_url for img in post.post_images],
                "author": post.author,
                "likes_count": 0,
                "created_at": post.created_at,
                "is_liked": is_liked,
                "is_bookmarked": is_bookmarked,
                "original_post_id": original.id,
                "original_post": {
                    "id": original.id,
                    "content": original.content,
                    "author_id": original.author_id,
                    "images": [img.image_url for img in post.original_post.post_images],
                    "author": original.author,
                    "likes_count": like_count,
                    "created_at": original.created_at,
                    "is_liked": is_liked,
                    "is_bookmarked": is_bookmarked,
                    "original_post_id": None,
                    "original_post": None
                }
            })
        else:
            like_count = post_crud.get_post_like_count(db, post.id)
            is_liked = False
            is_bookmarked = False

            if current_user:
                is_liked = post_crud.is_post_liked_by_user(db, post.id, current_user.id)
                is_bookmarked = post_crud.is_post_bookmarked_by_user(db, post.id, current_user.id)

            response.append({
                "id": post.id,
                "content": post.content,
                "author_id": post.author_id,
                "images": [img.image_url for img in post.post_images],
                "author": post.author,
                "likes_count": like_count,
                "created_at": post.created_at,
                "is_liked": is_liked,
                "is_bookmarked": is_bookmarked,
                "original_post_id": None,
                "original_post": None
            })

    return response

@router.get("/{post_id}", response_model=PostResponse)
def get_post(
    post_id: int,
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    post = db.query(Post)\
        .options(joinedload(Post.original_post).joinedload(Post.author))\
        .filter(Post.id == post_id)\
        .first()

    if not post:
        raise NotFoundException("Post")

    like_count = post_crud.get_post_like_count(db, post.id)
    is_liked = False
    is_bookmarked = False

    if current_user:
        is_liked = post_crud.is_post_liked_by_user(db, post.id, current_user.id)
        is_bookmarked = bookmark_crud.is_bookmarked(db, current_user.id, post.id)

    result = {
        "id": post.id,
        "content": post.content,
        "author_id": post.author_id,
        "images": [img.image_url for img in post.post_images],
        "author": post.author,
        "likes_count": like_count,
        "created_at": post.created_at,
        "is_liked": is_liked,
        "is_bookmarked": is_bookmarked,
        "original_post_id": post.original_post_id,
        "original_post": None
    }

    if post.original_post:
        orig_like_count = post_crud.get_post_like_count(db, post.original_post.id)
        orig_is_liked = False
        if current_user:
            orig_is_liked = post_crud.is_post_liked_by_user(db, post.original_post.id, current_user.id)

        result["original_post"] = {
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

    return result

@router.get("/user/{username}", response_model=List[PostResponse])
def get_user_posts(
    username: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_username(db, username)
    if not user:
        raise NotFoundException("User")

    posts = post_crud.get_posts_by_user(db, user.id, skip, limit)

    response = []

    for post in posts:
        if post.original_post_id and post.original_post:
            original = post.original_post

            like_count = post_crud.get_post_like_count(db, original.id)
            is_liked = False
            is_bookmarked = False
            is_retweeted_by_me = True

            if current_user:
                is_liked = post_crud.is_post_liked_by_user(db, original.id, current_user.id)
                is_bookmarked = bookmark_crud.is_bookmarked(db, current_user.id, original.id)

            response.append({
                "id": post.id,
                "content": post.content,
                "author_id": post.author_id,
                "images": [img.image_url for img in post.post_images],
                "author": post.author,
                "likes_count": 0,
                "created_at": post.created_at,
                "is_liked": False,
                "is_bookmarked": False,
                "is_retweeted_by_me": True,
                "original_post_id": original.id,
                "original_post": {
                    "id": original.id,
                    "content": original.content,
                    "author_id": original.author_id,
                    "images": [img.image_url for img in post.original_post.post_images],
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
        else:
            like_count = post_crud.get_post_like_count(db, post.id)
            is_liked = False
            is_bookmarked = False
            is_retweeted_by_me = False

            if current_user:
                is_liked = post_crud.is_post_liked_by_user(db, post.id, current_user.id)
                is_bookmarked = post_crud.is_post_bookmarked_by_user(db, post.id, current_user.id)
                is_retweeted_by_me = post_crud.is_post_retweeted_by_user(db, post.id, current_user.id)

            response.append({
                "id": post.id,
                "content": post.content,
                "author_id": post.author_id,
                "images": [img.image_url for img in post.post_images],
                "author": post.author,
                "likes_count": like_count,
                "created_at": post.created_at,
                "is_liked": is_liked,
                "is_bookmarked": is_bookmarked,
                "is_retweeted_by_me": is_retweeted_by_me,
                "original_post_id": None,
                "original_post": None
            })

    return response

@router.post("/{post_id}/retweet", status_code=status.HTTP_201_CREATED)
async def retweet_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    repost = await run_in_threadpool(post_crud.retweet_post, db, post_id, current_user.id)
    if not repost:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Post not found or already retweeted"
        )

    async for key in redis_client.scan_iter(f"feed:{current_user.id}:*"):
        await redis_client.delete(key)

    retweet_id = repost.id
    original_post = await run_in_threadpool(post_crud.get_post_by_id, db, post_id)
    if original_post:
        await run_in_threadpool(
            notification_crud.create_notification,
            db,
            NotificationCreate(
                type=NotificationType.retweet,
                author_id=current_user.id,
                user_id=original_post.author_id,
                post_id=post_id,
            ),
        )
    return {"message": "Post retweeted successfully", "retweet_id": retweet_id}

@router.delete("/{post_id}/retweet", status_code=status.HTTP_204_NO_CONTENT)
def unretweet_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = post_crud.unretweet_post(db, post_id, current_user.id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have not retweeted this post"
        )

    return None

@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)

def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = post_crud.delete_post(db, post_id, current_user.id)

    if not success:
        raise ForbiddenException("You can only delete your own posts")

    return None
