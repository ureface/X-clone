from sqlalchemy.orm import Session
from app.models.chat import Chat
from app.models.chat_member import ChatMember
from typing import Optional, List

def create_chat(db: Session, created_by: int) -> Chat:
    chat = Chat(created_by=created_by)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat

def get_chat_by_id(db: Session, chat_id: int) -> Optional[Chat]:
    return db.query(Chat).filter(Chat.id == chat_id).first()

def get_chats_by_user(db: Session, user_id: int) -> List[Chat]:
    return db.query(Chat).join(ChatMember, ChatMember.chat_id == Chat.id).filter(ChatMember.user_id == user_id).all()


def delete_chat(db: Session, chat_id: int) -> bool:
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        return False

    db.delete(chat)
    db.commit()
    return True
