from typing import List, Optional
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import desc, func
from app.models.user import User
from app.models.like import Like
from app.models.post import Post
from app.models.follow import Follow
from app.models.bookmark import Bookmark
from app.schemas.post import PostCreate,  PostRetweet, PostResponse
from app.models.post_images import PostImage


def create_post(db: Session, post: PostCreate, author_id: int) -> Post:
    db_post = Post(
        content=post.content,
        author_id=author_id,
    )

    db.add(db_post)
    db.commit()
    db.refresh(db_post)

    return db_post

def post_load_options():
    return (
        joinedload(Post.author),
        selectinload(Post.post_images),
        joinedload(Post.original_post).options(
            joinedload(Post.author),
            selectinload(Post.post_images),
        ),
    )

def save_post_images(db: Session, post_id: int, image_url: List[str]):
    for url in image_url:
        post_image = PostImage(
            post_id=post_id,
            image_url=url
        )
        db.add(post_image)
    db.commit()

def get_post_by_id(db: Session, post_id: int) -> Optional[Post]:
    return db.query(Post).filter(Post.id == post_id).first()

def search_posts(
    db: Session,
    content: str,
    skip: int = 0,
    limit: int = 20,
) -> List[Post]:
    return (
        db.query(Post)
        .options(*post_load_options())
        .filter(Post.content.ilike(f"%{content}%"))
        .order_by(desc(Post.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )

def get_posts_by_user(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20
) -> List[Post]:
    return (
        db.query(Post)
        .options(*post_load_options())
        .filter(Post.author_id == user_id)
        .order_by(desc(Post.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )

def get_retweets_by_user(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20
) -> List[Post]:
    return(
        db.query(Post)
        .options(*post_load_options())
        .filter(
            Post.author_id == user_id,
            Post.original_post_id.isnot(None)
        )
        .order_by(desc(Post.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )

def retweet_post(db: Session, original_post_id: int, user_id: int):
    original_post = get_post_by_id(db, original_post_id)

    if not original_post:
        return None

    existing_retweet = db.query(Post).filter(
        Post.author_id == user_id,
        Post.original_post_id == original_post_id
    ).first()

    if existing_retweet:
        return None

    new_post = Post(
        author_id=user_id,
        original_post_id=original_post_id,
        content=original_post.content
    )

    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    return new_post

def is_post_retweeted_by_user(db: Session, post_id: int, user_id: int) -> bool:
    return db.query(Post).filter(
        Post.author_id == user_id,
        Post.original_post_id == post_id
    ).first() is not None

def is_post_bookmarked_by_user(db: Session, post_id: int, user_id: int) -> bool:
    return db.query(Bookmark).filter(
        Bookmark.user_id == user_id,
        Bookmark.post_id == post_id
    ).first() is not None

def unretweet_post(db: Session, original_post_id: int, user_id: int) -> bool:
    db_post = db.query(Post).filter(Post.author_id == user_id, Post.original_post_id == original_post_id).first()
    if not db_post:
        return False

    db.delete(db_post)
    db.commit()

    return True

def delete_post(db: Session, post_id: int, user_id: int) -> bool:
    db_post = db.query(Post).filter(Post.id == post_id, Post.author_id == user_id).first()

    if not db_post:
        return False

    db.delete(db_post)
    db.commit()

    return True

def get_post_like_count(db: Session, post_id: int) -> int:
    return db.query(Like).filter(Like.post_id == post_id).count()

def is_post_liked_by_user(db: Session, post_id: int, user_id: int) -> bool:
    like = db.query(Like).filter(Like.post_id == post_id, Like.user_id == user_id).first()

    return bool(like)


def build_post_responses(
    db: Session,
    posts: List[Post],
    current_user: Optional[User],
) -> List[PostResponse]:

    if not posts:
        return []

    target_ids = {p.original_post_id or p.id for p in posts}

    like_counts = dict(
        db.query(Like.post_id, func.count(Like.id))
        .filter(Like.post_id.in_(target_ids))
        .group_by(Like.post_id)
        .all()
    )

    liked, bookmarked, retweeted = set(), set(), set()

    if current_user:
        uid = current_user.id

        liked = {
            pid for (pid,) in db.query(Like.post_id)
            .filter(
                Like.user_id == uid,
                Like.post_id.in_(target_ids)
            )
        }

        bookmarked = {
            pid for (pid,) in db.query(Bookmark.post_id)
            .filter(
                Bookmark.user_id == uid,
                Bookmark.post_id.in_(target_ids)
            )
        }

        retweeted = {
            pid for (pid,) in db.query(Post.original_post_id)
            .filter(
                Post.author_id == uid,
                Post.original_post_id.in_(target_ids)
            )
        }

    responses = []

    for post in posts:
        data = PostResponse.model_validate(post)
        data.images = [img.image_url for img in post.post_images]

        if post.original_post and data.original_post:
            orig = post.original_post
            inner = data.original_post

            inner.images = [img.image_url for img in orig.post_images]
            inner.likes_count = like_counts.get(orig.id, 0)
            inner.is_liked = orig.id in liked
            inner.is_bookmarked = orig.id in bookmarked
            inner.is_retweeted_by_me = orig.id in retweeted

            data.likes_count = 0
            data.is_liked = False
            data.is_bookmarked = False
            data.is_retweeted_by_me = False

        else:
            data.likes_count = like_counts.get(post.id, 0)
            data.is_liked = post.id in liked
            data.is_bookmarked = post.id in bookmarked
            data.is_retweeted_by_me = post.id in retweeted

        responses.append(data)

    return responses
