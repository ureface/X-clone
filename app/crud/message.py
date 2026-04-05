from app.models.message import Message
from sqlalchemy.orm import Session
from typing import List, Optional


def create_message(db: Session, content: str, author_id: int, chat_id: int) -> Message:
    message = Message(content=content, author_id=author_id, chat_id=chat_id)
    db.add(message)
    db.commit()
    db.refresh(message)

    return message

def get_messages_by_chat(db: Session, chat_id: int) -> List[Message]:
    return db.query(Message).filter(Message.chat_id == chat_id).order_by(Message.created_at).all()

def get_message_by_id(db: Session, message_id: int) -> Optional[Message]:
    return db.query(Message).filter(Message.id == message_id).first()

def delete_message(db: Session, message_id: int, author_id: int) -> bool:
    db_message = db.query(Message).filter(
        Message.id == message_id,
        Message.author_id == author_id
    ).first()

    if not db_message:
        return False

    db.delete(db_message)
    db.commit()
    return True
