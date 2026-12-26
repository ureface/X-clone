from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.crud import chat as chat_crud
from app.crud import chat_member as chat_member_crud
from sqlalchemy.orm import Session
from app.models.chat_member import ChatMember
from app.schemas.chat_member import ChatMemberResponse
from app.models.user import User
from fastapi import APIRouter, Depends, status
from typing import List
from app.utils.exceptions import ForbiddenException, NotFoundException


router = APIRouter()


@router.post("/{chat_id}/members/{user_id}", response_model=ChatMemberResponse, status_code=status.HTTP_201_CREATED)
def add_chat_member(
    chat_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat_member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not chat_member:
        raise ForbiddenException("You are not a member of this chat")

    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")

    if not chat.is_group:
        raise ForbiddenException("Not allowed in a direct message")

    if bool(chat.only_admin_can_invite) and not bool(chat_member.is_admin):
        raise ForbiddenException("Only admins can invite new members")

    add_member = chat_member_crud.add_chat_member(db, chat_id, user_id, is_admin=False)
    return add_member

@router.get("/{chat_id}/members", response_model=List[ChatMemberResponse], status_code=status.HTTP_200_OK)
def members_list(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not member:
        raise ForbiddenException("You are not a member of this chat")

    members = chat_member_crud.get_chat_members(db, chat_id)
    return members

@router.patch("/{chat_id}/members/{user_id}", response_model=ChatMemberResponse)
def promote_demote_member(
    chat_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not current_member or not current_member.is_admin:
        raise ForbiddenException("Only admins can promote or demote members")

    target_member = chat_member_crud.get_chat_member(db, chat_id, user_id)
    if not target_member:
        raise NotFoundException("Member")

    update = chat_member_crud.set_admin_status(db, chat_id, user_id, is_admin=not target_member.is_admin)
    return update

@router.delete("/{chat_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_chat_member(
    chat_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")

    if not chat.is_group:
        raise ForbiddenException("Not allowed in a direct message")

    chat_member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not chat_member:
        raise ForbiddenException("You are not a member of this chat")

    # if not chat_member.is_admin:
    #     raise ForbiddenException("Only admins can remove members")

    if user_id != current_user.id and not chat_member.is_admin:
        raise ForbiddenException("Only admins can remove members")

    target_member = chat_member_crud.get_chat_member(db, chat_id, user_id)
    if not target_member:
        raise NotFoundException("Member")

    if target_member.is_admin:
        admins = db.query(ChatMember).filter(
            ChatMember.chat_id == chat_id,
            ChatMember.is_admin.is_(True)
        ).count()

        if admins <= 1:
            raise ForbiddenException("Cannot remove the last admin")

    if not chat_member_crud.remove_chat_member(db, chat_id, user_id, current_user.id):
        raise NotFoundException("Member")

    return None
