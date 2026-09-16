from app.models.ai_chat import AIChat, AIMessage
from sqlalchemy.orm import Session
from typing import List, Optional


def create_ai_chat(db: Session, user_id: int) -> AIChat:
    chat = AIChat(user_id=user_id)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat


def get_ai_chat_by_user(db: Session, user_id: int) -> Optional[AIChat]:
    return db.query(AIChat).filter(AIChat.user_id == user_id).first()


def create_ai_message(db: Session, ai_chat_id: int, content: str, is_from_ai: bool = False) -> AIMessage:
    message = AIMessage(ai_chat_id=ai_chat_id, content=content, is_from_ai=is_from_ai)
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def get_messages_by_ai_chat(db: Session, ai_chat_id: int) -> List[AIMessage]:
    return (
        db.query(AIMessage)
        .filter(AIMessage.ai_chat_id == ai_chat_id)
        .order_by(AIMessage.created_at)
        .all()
    )
