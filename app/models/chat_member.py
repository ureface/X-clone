from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column

from app.core.database import Base


class ChatMember(Base):
    __tablename__ = "chatmembers"

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_id: Mapped[int] = mapped_column(ForeignKey("chats.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    is_admin: Mapped[bool] = mapped_column(default=False)

    chat = relationship("Chat", back_populates="members")
    user = relationship("User", back_populates="chat_member")
