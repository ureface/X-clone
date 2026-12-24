from sqlalchemy.orm import Session
from app.models.chat_member import ChatMember
from typing import Optional, List


def add_chat_member(db: Session, chat_id: int, user_id: int, is_admin: bool = False) -> Optional[ChatMember]:
    chat_member = db.query(ChatMember).filter(ChatMember.chat_id == chat_id, ChatMember.user_id == user_id).first()
    if chat_member:
        return None

    new_chat_member = ChatMember(chat_id=chat_id, user_id=user_id, is_admin=is_admin)
    db.add(new_chat_member)
    db.commit()
    db.refresh(new_chat_member)
    return new_chat_member

def get_chat_members(db: Session, chat_id: int) -> List[ChatMember]:
     return db.query(ChatMember).filter(ChatMember.chat_id == chat_id).all()

def get_chat_member(db: Session, chat_id: int, user_id: int) -> Optional[ChatMember]:
    return db.query(ChatMember).filter(ChatMember.chat_id == chat_id, ChatMember.user_id == user_id).first()

def set_admin_status(db: Session, chat_id: int, user_id: int, is_admin: bool) -> Optional[ChatMember]:
    member = get_chat_member(db, chat_id, user_id)
    if not member:
        return None

    member.is_admin = is_admin
    db.commit()
    db.refresh(member)
    return member

def remove_chat_member(db: Session, chat_id: int, user_id: int, admin_id: int) -> bool:
    admin = db.query(ChatMember).filter(ChatMember.chat_id == chat_id, ChatMember.user_id == admin_id, ChatMember.is_admin.is_(True)).first()
    if not admin:
        return False

    member = db.query(ChatMember).filter(ChatMember.chat_id == chat_id, ChatMember.user_id == user_id).first()
    if not member:
        return False

    db.delete(member)
    db.commit()
    return True
