from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.follow import Follow
from app.models.user import User


def follow_user(db: Session, follower_id: int, followed_id: int) -> Optional[Follow]:
    existing_follow = db.query(Follow).filter(
        Follow.follower_id == follower_id,
        Follow.followed_id == followed_id
    ).first()

    if existing_follow:
        return None

    db_follow = Follow(
        follower_id=follower_id,
        followed_id=followed_id
    )

    db.add(db_follow)
    db.commit()
    db.refresh(db_follow)

    return db_follow
def unfollow_user(db: Session, follower_id: int, followed_id: int) -> bool:
    db_follow = db.query(Follow).filter(
        Follow.follower_id == follower_id,
        Follow.followed_id == followed_id,
    ).first()

    if not db_follow:
        return False

    db.delete(db_follow)
    db.commit()

    return True

def is_following(db: Session, follower_id: int, followed_id: int) -> bool:
    follow = db.query(Follow).filter(
        Follow.follower_id == follower_id,
        Follow.followed_id == followed_id,
    ).first()

    return bool(follow)

def get_followers(db: Session, user_id: int) -> List[User]:
    return db.query(User)\
    .join(Follow, Follow.follower_id == User.id)\
    .filter(Follow.followed_id == user_id)\
    .all()

def get_following(db: Session, user_id: int) -> List[User]:
    return db.query(User)\
    .join(Follow, Follow.followed_id == User.id)\
    .filter(Follow.follower_id == user_id)\
    .all()
