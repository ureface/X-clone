from app.models.ai_chat import AIChat
from sqlalchemy.orm import Session
from typing import Optional


def create_ai_chat(db: Session, user_id: int) -> AIChat:
    chat = AIChat(user_id=user_id)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat

def get_ai_chat_by_user(db: Session, user_id: int) -> Optional[AIChat]:
    return db.query(AIChat).filter(AIChat.user_id == user_id).first()

def get_ai_chat_by_id(db: Session, chat_id: int, user_id: int) -> Optional[AIChat]:
    return db.query(AIChat).filter(AIChat.id == chat_id, AIChat.user_id == user_id).first()
