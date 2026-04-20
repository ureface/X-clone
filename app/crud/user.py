import secrets
from datetime import datetime, timedelta, UTC, timezone
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.user import User
from app.models.post import Post
from app.models.follow import Follow
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash
from app.schemas.user import UserCreate


def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()

def generate_email_change_token(db: Session, user_id: int, new_email: str) -> str:
    token = secrets.token_urlsafe(32)
    user = get_user_by_id(db, user_id)
    user.email_change_token = token
    user.email_change_new = new_email
    user.email_change_expires = datetime.now(UTC) + timedelta(minutes=10)
    db.commit()

    return token

def get_user_by_username(db: Session, username: str) -> Optional[User]:
    return db.query(User).filter(User.username == username).first()

def get_user_by_email_or_username(db: Session, identifier: str) -> Optional[User]:
    return db.query(User).filter(or_(User.email == identifier, User.username == identifier)).first()

def generate_reset_token(db: Session, user_id: int):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return None

    token = secrets.token_urlsafe(32)

    user.reset_token = token
    user.email_change_expires = datetime.now(timezone.utc) + timedelta(minutes=10)

    db.commit()
    return token

def get_user_by_reset_token(db: Session, token: str) -> Optional[User]:
    return db.query(User).filter(User.reset_token == token).first()

def get_user_by_email_change_token(db: Session, token: str) -> Optional[User]:
    return db.query(User).filter(User.email_change_token == token).first()

def search_users(db: Session, q: str) -> List[User]:
    return db.query(User).filter(or_(User.username.ilike(f"%{q}%"), User.full_name.ilike(f"%{q}%"))).all()

def create_user(db: Session, user: UserCreate) -> User:
    hashed_password = get_password_hash(user.password)

    db_user = User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password,
        full_name=user.full_name,
        bio=user.bio
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user

def update_user_avatar(db: Session, user_id: int, image_url: str) -> Optional[User]:
    user = get_user_by_id(db, user_id)
    if not user:
        return None

    user.profile_image_url = image_url

    db.commit()
    db.refresh(user)

    return user

def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[User]:
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        return None

    update_data = user_update.model_dump(exclude_unset=True)

    if "password" in update_data:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))

    for field, value in update_data.items():
        setattr(db_user, field, value)

    db.commit()
    db.refresh(db_user)

    return db_user

def get_user_stats(db: Session, user_id: int) -> dict:
    followers_count = db.query(Follow).filter(Follow.followed_id == user_id).count()
    following_count = db.query(Follow).filter(Follow.follower_id == user_id).count()
    posts_count = db.query(Post).filter(Post.author_id == user_id).count()

    return {
        "followers_count": followers_count,
        "following_count": following_count,
        "posts_count": posts_count
    }
