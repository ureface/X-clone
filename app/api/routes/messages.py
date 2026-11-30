import logging
from fastapi.concurrency import run_in_threadpool
from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.crud import chat as chat_crud
from app.crud import chat_member as chat_member_crud
from app.crud import message as message_crud
from app.utils.connection_manager import ConnectionManager
from app.core.database import SessionLocal
from app.crud import user as user_crud
from app.core.security import decode_access_token
from app.schemas.message import MessageCreate, MessageResponse
from sqlalchemy.orm import Session
from app.models.user import User
from fastapi import APIRouter, Depends, status, WebSocket, WebSocketDisconnect
from typing import List
from app.utils.exceptions import ForbiddenException, NotFoundException


router = APIRouter()

manager = ConnectionManager()

logger = logging.getLogger(__name__)


@router.websocket("/{chat_id}/ws")
async def websocket_endpoint(websocket: WebSocket, chat_id: int, token: str):
    user_id_str = decode_access_token(token)
    if not user_id_str or not user_id_str.isdigit():
        await websocket.close()
        return

    db = SessionLocal()


    try:
        user = await run_in_threadpool(user_crud.get_user_by_id, db, int(user_id_str))
        if not user:
            await websocket.close()
            return

        member = await run_in_threadpool(chat_member_crud.get_chat_member, db, chat_id, user.id)
        if not member:
            await websocket.close()
            return

        await manager.connect(chat_id, websocket)
        try:
            while True:
                data = await websocket.receive_text()
                if not data.strip() or len(data) > 500:
                    continue
                await run_in_threadpool(message_crud.create_message, db, data, user.id, chat_id)
                await manager.broadcast(chat_id, data)
        except WebSocketDisconnect:
            pass

        except Exception:
            logger.exception(
                "Unexpected WebSocket error: chat_id=%s, user_id=%s",
                chat_id,
                user.id
            )

        finally:
            manager.disconnect(chat_id, websocket)

    finally:
        db.close()

@router.post("/{chat_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def create_message(
    chat_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")

    member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not member:
        raise ForbiddenException("You are not a member of this chat")

    message = message_crud.create_message(db, message_data.content, current_user.id, chat_id)
    return message

@router.get("/{chat_id}/messages", response_model=List[MessageResponse], status_code=status.HTTP_200_OK)
def get_messages_by_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")

    member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not member:
        raise ForbiddenException()

    messages = message_crud.get_messages_by_chat(db, chat_id)
    return messages

@router.delete("/{chat_id}/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(
    chat_id: int,
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chat = chat_crud.get_chat_by_id(db, chat_id)
    if not chat:
        raise NotFoundException("Chat")

    member = chat_member_crud.get_chat_member(db, chat_id, current_user.id)
    if not member:
        raise ForbiddenException()

    message = message_crud.get_message_by_id(db, message_id)
    if not message:
        raise NotFoundException("Message")

    is_own_message = message.author_id == current_user.id
    if not is_own_message:
        if not bool(member.is_admin):
            raise ForbiddenException("Only admins can delete other members messages")

    message_delete = message_crud.delete_message(db, message_id, message.author_id)

    if not message_delete:
        raise ForbiddenException("You can only delete your own posts")

    return None
