from app.models.ai_message import AIMessage
from sqlalchemy.orm import Session
from typing import Optional, List


def create_message_in_ai_chat(db: Session, ai_chat_id: int, content: str, is_from_ai: bool = False) -> AIMessage:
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


def get_message_in_ai_chat(db: Session, ai_chat_id: int, message_id: int) -> Optional[AIMessage]:
    return db.query(AIMessage).filter(AIMessage.id == message_id, AIMessage.ai_chat_id == ai_chat_id).first()


def edit_message_in_ai_chat(db: Session, ai_chat_id: int, message_id: int, content: str) -> Optional[AIMessage]:
    edited_message = db.query(AIMessage).filter(AIMessage.id == message_id, AIMessage.ai_chat_id == ai_chat_id).first()
    if not edited_message:
        return None

    edited_message.content = content
    db.commit()
    db.refresh(edited_message)
    return edited_message
