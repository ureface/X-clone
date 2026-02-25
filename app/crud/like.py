from typing import Optional, List
from sqlalchemy.orm import Session

from app.models.like import Like


def like_post(db: Session, user_id: int, post_id: int) -> Optional[Like]:
    existing_like = db.query(Like).filter(
        Like.user_id == user_id,
        Like.post_id == post_id
    ).first()

    if existing_like:
        return None

    db_like = Like(
        user_id=user_id,
        post_id=post_id
    )

    db.add(db_like)
    db.commit()
    db.refresh(db_like)

    return db_like

def get_likes_by_user(db: Session, user_id: int) -> List[Like]:
    return db.query(Like).filter(Like.user_id == user_id).all()

def unlike_post(db: Session, user_id: int, post_id: int) -> bool:
    db_like = db.query(Like).filter(
        Like.user_id == user_id,
        Like.post_id == post_id
    ).first()

    if not db_like:
        return False

    db.delete(db_like)
    db.commit()

    return True
