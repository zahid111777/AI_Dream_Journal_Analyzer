from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import date, datetime


class DreamCreate(BaseModel):
    content: str
    dream_date: date
    dream_type: str  # nightmare|pleasant|neutral|lucid|strange
    vividness: int  # 1-5
    emotions: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    sleep_duration_hours: Optional[float] = None

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Please describe your dream before saving.")
        return v.strip()

    @field_validator("vividness")
    @classmethod
    def vividness_range(cls, v):
        if v < 1 or v > 5:
            raise ValueError("Vividness must be between 1 and 5.")
        return v

    @field_validator("dream_type")
    @classmethod
    def valid_dream_type(cls, v):
        valid_types = {"nightmare", "pleasant", "neutral", "lucid", "strange"}
        if v not in valid_types:
            raise ValueError(f"Dream type must be one of: {', '.join(valid_types)}")
        return v


class DreamUpdate(BaseModel):
    content: Optional[str] = None
    dream_type: Optional[str] = None
    vividness: Optional[int] = None
    emotions: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    sleep_duration_hours: Optional[float] = None


class DreamResponse(BaseModel):
    id: int
    user_id: int
    content: str  # Decrypted
    dream_date: date
    dream_type: str
    vividness: int
    emotions: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    sleep_duration_hours: Optional[float] = None
    is_analyzed: bool = False
    created_at: datetime
    analysis: Optional["AnalysisBrief"] = None

    class Config:
        from_attributes = True


class AnalysisBrief(BaseModel):
    emotional_tone: Optional[str] = None
    tone_score: Optional[float] = None
    themes: Optional[List[str]] = None

    class Config:
        from_attributes = True


class DreamListResponse(BaseModel):
    dreams: List[DreamResponse]
    total: int
    page: int
    per_page: int
