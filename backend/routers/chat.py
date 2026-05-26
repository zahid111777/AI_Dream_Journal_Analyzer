from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional

from database import get_db
from models.user import User
from models.chat_message import ChatMessage
from schemas.chat import ChatMessageCreate, ChatMessageResponse, ChatHistoryResponse
from services.auth_service import get_current_user
from services.chat_service import chat_with_ai

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/message", response_model=ChatMessageResponse)
def send_message(
    data: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not data.content or not data.content.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Message cannot be empty")

    # Save user message
    user_msg = ChatMessage(
        user_id=current_user.id,
        dream_id=data.dream_id,
        role="user",
        content=data.content.strip(),
    )
    db.add(user_msg)
    db.commit()

    # Get AI response
    ai_response = chat_with_ai(db, current_user, data.content.strip(), data.dream_id)

    # Save AI message
    ai_msg = ChatMessage(
        user_id=current_user.id,
        dream_id=data.dream_id,
        role="assistant",
        content=ai_response,
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return ChatMessageResponse(
        id=ai_msg.id,
        user_id=ai_msg.user_id,
        dream_id=ai_msg.dream_id,
        role=ai_msg.role,
        content=ai_msg.content,
        created_at=ai_msg.created_at,
    )


@router.get("/history", response_model=ChatHistoryResponse)
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return ChatHistoryResponse(
        messages=[
            ChatMessageResponse(
                id=m.id, user_id=m.user_id, dream_id=m.dream_id,
                role=m.role, content=m.content, created_at=m.created_at,
            )
            for m in messages
        ],
        total=len(messages),
    )


@router.get("/history/{dream_id}", response_model=ChatHistoryResponse)
def get_dream_chat_history(
    dream_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id, ChatMessage.dream_id == dream_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return ChatHistoryResponse(
        messages=[
            ChatMessageResponse(
                id=m.id, user_id=m.user_id, dream_id=m.dream_id,
                role=m.role, content=m.content, created_at=m.created_at,
            )
            for m in messages
        ],
        total=len(messages),
    )
