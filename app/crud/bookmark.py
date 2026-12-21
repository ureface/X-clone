from app.crud.post import post_load_options
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models.post import Post
from app.models.bookmark import Bookmark


def bookmark_post(db: Session, user_id: int, post_id: int) -> Optional[Bookmark]:
    existing_bookmark = db.query(Bookmark).filter(
        Bookmark.user_id == user_id,
        Bookmark.post_id == post_id
    ).first()

    if existing_bookmark:
        return None

    db_bookmark = Bookmark(
        user_id=user_id,
        post_id=post_id
    )

    db.add(db_bookmark)
    db.commit()
    db.refresh(db_bookmark)

    return db_bookmark

def unbookmark_post(db: Session, user_id: int, post_id: int) -> bool:
    db_bookmark = db.query(Bookmark).filter(
        Bookmark.user_id == user_id,
        Bookmark.post_id == post_id
    ).first()

    if not db_bookmark:
        return False

    db.delete(db_bookmark)
    db.commit()

    return True

def get_user_bookmarks(db: Session, user_id: int, skip=0, limit=20) -> List[Post]:
    return db.query(Post)\
        .join(Bookmark, Bookmark.post_id == Post.id)\
        .options(*post_load_options())\
        .filter(Bookmark.user_id == user_id)\
        .order_by(desc(Bookmark.created_at))\
        .offset(skip)\
        .limit(limit)\
        .all()

def is_bookmarked(db: Session, user_id: int, post_id: int) -> bool:
    return bool(
        db.query(Bookmark)
        .filter(Bookmark.user_id == user_id, Bookmark.post_id == post_id)
        .first()
    )
