from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.schemas.chat import ChatCreate, ChatResponse
from app.crud import chat as chat_crud
from app.crud import chat_member as chat_member_crud
from sqlalchemy.orm import Session
from app.models.user import User
from fastapi import APIRouter, Depends, status
from app.utils.exceptions import NotFoundException, ForbiddenException
from typing import List


router = APIRouter()


@router.post("/", response_model=ChatResponse, status_code=status.HTTP_201_CREATED)
def create_chat(
    chat_data: ChatCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_ids = set(chat_data.user_ids) - {current_user.id}
    if len(user_ids) == 1:
        return chat_crud.find_or_create_chat(db, current_user.id, user_ids.pop())
    new_chat = chat_crud.create_chat(db, current_user.id, is_group=True)
    chat_member_crud.add_chat_member(db, new_chat.id, current_user.id, is_admin=True)

    for user_id in chat_data.user_ids:
        chat_member_crud.add_chat_member(db, new_chat.id, user_id, is_admin=False)

    return new_chat

@router.post('/dm/{user_id}', response_model=ChatResponse, status_code=status.HTTP_200_OK)
def find_or_create_dm(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat = chat_crud.find_or_create_chat(db, current_user.id, user_id)
    return chat

@router.get("/", response_model=List[ChatResponse])
def get_chats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chats = chat_crud.get_chats_by_user(db, current_user.id)
    if not chats:
        return []

    return chats

@router.get("/{chat_id}", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def get_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")
    is_member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not is_member:
        raise ForbiddenException()

    return chat

@router.delete("/{chat_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_chat = chat_crud.get_chat_by_id(db, chat_id)
    if not current_chat:
        raise NotFoundException("Chat")

    is_member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not is_member or not bool(is_member.is_admin):
        raise ForbiddenException()

    db.delete(current_chat)
    db.commit()

    return None
