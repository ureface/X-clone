from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.schemas.ai_chat import AIChatResponse
from app.crud import ai_chat as ai_chat_crud
from sqlalchemy.orm import Session
from app.models.user import User
from fastapi import APIRouter, Depends, status
from app.utils.exceptions import NotFoundException


router = APIRouter()


@router.post("/", response_model=AIChatResponse, status_code=status.HTTP_200_OK)
def start_ai_chat(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = ai_chat_crud.get_ai_chat_by_user(db, current_user.id)
    if existing:
        return existing
    return ai_chat_crud.create_ai_chat(db, current_user.id)

@router.get("/{ai_chat_id}", response_model=AIChatResponse, status_code=status.HTTP_200_OK)
def get_ai_chat(
    ai_chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat_ai = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not chat_ai:
        raise NotFoundException("Chat")

    return chat_ai

@router.delete("/{ai_chat_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_ai_chat(
    ai_chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_ai_chat = ai_chat_crud.get_ai_chat_by_id(db, ai_chat_id, current_user.id)
    if not current_ai_chat:
        raise NotFoundException("Chat")

    db.delete(current_ai_chat)
    db.commit()

    return None
