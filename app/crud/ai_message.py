from app.models.ai_message import AIMessage
from sqlalchemy.orm import Session
from typing import List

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
