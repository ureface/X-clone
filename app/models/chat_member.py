from sqlalchemy import Column, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.core.database import Base


class ChatMember(Base):
    __tablename__ = "chatmembers"

    id = Column(Integer, primary_key=True, nullable=False)
    chat_id = Column(Integer, ForeignKey("chats.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    chat = relationship("Chat", back_populates="chat_member")
    user = relationship("User", back_populates="chat_member")
