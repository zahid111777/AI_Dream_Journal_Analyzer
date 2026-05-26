from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


class PatternResponse(BaseModel):
    id: int
    user_id: int
    pattern_type: str
    title: str
    description: Optional[str] = None
    related_dreams: Optional[List[int]] = None
    first_detected: date
    occurrences: int
    is_active: bool
    is_dismissed: bool
    created_at: datetime

    class Config:
        from_attributes = True


class PatternListResponse(BaseModel):
    patterns: List[PatternResponse]
    total: int
