from sqlalchemy.orm import Session
from app.models.chat import Chat
from app.models.chat_member import ChatMember
from app.schemas.chat import ChatResponse
from app.crud.chat_member import add_chat_member
from typing import Optional, List


def create_chat(db: Session, created_by: int, is_group: bool = False) -> Chat:
    chat = Chat(created_by=created_by, is_group=is_group)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat

def get_chat_by_id(db: Session, chat_id: int) -> Optional[Chat]:
    return db.query(Chat).filter(Chat.id == chat_id).first()

def get_chats_by_user(db: Session, user_id: int) -> List[Chat]:
    return db.query(Chat).join(ChatMember, ChatMember.chat_id == Chat.id).filter(ChatMember.user_id == user_id).all()

def find_or_create_chat(db: Session, current_user_id: int, other_user_id: int) -> Chat:
    existing = (
        db.query(Chat)
        .join(ChatMember, ChatMember.chat_id == Chat.id)
        .filter(ChatMember.user_id == current_user_id, Chat.is_group.is_(False))
        .all()
    )

    for chat in existing:
        member_ids = {m.user_id for m in chat.members}
        if member_ids == {current_user_id, other_user_id}:
            return chat

    chat = Chat(created_by=current_user_id)
    db.add(chat)
    db.commit()
    db.refresh(chat)

    add_chat_member(db, chat.id, current_user_id, is_admin=True)
    add_chat_member(db, chat.id, other_user_id, is_admin=False)

    return chat

def delete_chat(db: Session, chat_id: int) -> bool:
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        return False

    db.delete(chat)
    db.commit()
    return True
