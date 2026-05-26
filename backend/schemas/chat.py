from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ChatMessageCreate(BaseModel):
    content: str
    dream_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    id: int
    user_id: int
    dream_id: Optional[int] = None
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChatHistoryResponse(BaseModel):
    messages: List[ChatMessageResponse]
    total: int
