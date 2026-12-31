from datetime import datetime
from sqlalchemy import Column, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    is_email_verified: Mapped[bool] = mapped_column(default=False)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(default=True)
    full_name = Column(String, nullable=False)
    bio = Column(String, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    reset_token: Mapped[str | None] = mapped_column(String, nullable=True)
    reset_token_expires: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    email_change_token: Mapped[str | None] = mapped_column(String, nullable=True)
    email_change_new: Mapped[str | None] = mapped_column(String, nullable=True)
    email_change_expires: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    profile_image_url = Column(String, nullable=True)

    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")
    likes = relationship("Like", back_populates="user", cascade="all, delete-orphan")

    bookmarks = relationship("Bookmark", back_populates="user", cascade="all, delete-orphan")

    ai_chats = relationship("AIChat", back_populates="user", cascade="all, delete-orphan")

    comments = relationship("Comment", back_populates="author", cascade="all, delete-orphan")

    messages = relationship("Message", back_populates="author", cascade="all, delete-orphan")

    chat_member = relationship("ChatMember", back_populates="user")

    following = relationship(
        "Follow",
        foreign_keys="Follow.follower_id",
        back_populates="follower",
        cascade="all, delete-orphan"
    )

    followers = relationship(
        "Follow",
        foreign_keys="Follow.followed_id",
        back_populates="followed",
        cascade="all, delete-orphan"
    )
