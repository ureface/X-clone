from app.core.database import get_db
from app.crud import ai_chat as ai_chat_crud
from app.crud import ai_message as ai_message_crud
from app.api.dependencies import get_current_user
from app.schemas.ai_message import AIMessageCreate, AIMessageResponse
from app.utils.ai_client import get_ai_reply
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.models.user import User
from app.utils.exceptions import NotFoundException
from typing import List

router = APIRouter()


@router.post("/{ai_chat_id}", response_model=AIMessageResponse, status_code=status.HTTP_201_CREATED)
def create_message(
    ai_chat_id: int,
    message_data: AIMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ai_chat = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not ai_chat:
        raise NotFoundException("Chat")

    ai_message_crud.create_message_in_ai_chat(db, ai_chat_id, message_data.content, is_from_ai=False)

    reply_text = get_ai_reply(message_data.content)
    message_to_ai_chat = ai_message_crud.create_message_in_ai_chat(db, ai_chat_id, reply_text, is_from_ai=True)

    return message_to_ai_chat


@router.get("/{ai_chat_id}/messages", response_model=List[AIMessageResponse], status_code=status.HTTP_200_OK)
def get_messages_by_chat(
    ai_chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ai_chat = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not ai_chat:
        raise NotFoundException("Chat")

    ai_chat_messages = ai_message_crud.get_messages_by_ai_chat(db, ai_chat_id)
    return ai_chat_messages

@router.patch("/{ai_chat_id}/messages/{message_id}", response_model=List[AIMessageResponse], status_code=status.HTTP_200_OK)
def edit_message(
    ai_chat_id: int,
    message_id: int,
    message_data: AIMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ai_chat = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not ai_chat:
        raise NotFoundException("Chat")

    edit_user_message = ai_message_crud.edit_message_in_ai_chat(db, ai_chat_id, message_id, message_data.content)
    if not edit_user_message:
        raise NotFoundException("Message")

    return edit_user_message

@router.post("/{ai_chat_id}/messages/{message_id}/retry", response_model=AIMessageResponse, status_code=status.HTTP_201_CREATED)
def retry_ai_message(
    ai_chat_id: int,
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ai_chat = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not ai_chat:
        raise NotFoundException("Chat")

    original_message = ai_message_crud.get_message_in_ai_chat(db, ai_chat_id, message_id)
    if not original_message:
        raise NotFoundException("Message")

    reply_text = get_ai_reply(original_message.content)
    new_reply = ai_message_crud.create_message_in_ai_chat(db, ai_chat_id, reply_text, is_from_ai=True)

    return new_reply
