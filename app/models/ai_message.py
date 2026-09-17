from sqlalchemy import Column, Text, Integer, ForeignKey, DateTime, Boolean, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class AIMessage(Base):
    __tablename__ = "ai_messages"

    id = Column(Integer, primary_key=True, index=True)
    ai_chat_id = Column(Integer, ForeignKey("ai_chats.id"), nullable=False)
    content = Column(Text, nullable=False)
    is_from_ai = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    chat = relationship("AIChat", back_populates="messages")
