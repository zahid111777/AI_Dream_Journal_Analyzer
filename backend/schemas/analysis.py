from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SymbolDetail(BaseModel):
    symbol: str
    meaning: str


class AnalysisResponse(BaseModel):
    id: int
    dream_id: int
    themes: Optional[List[str]] = None
    symbols: Optional[List[SymbolDetail]] = None
    emotional_tone: Optional[str] = None
    tone_score: Optional[float] = None
    possible_connection: Optional[str] = None
    recurring_elements: Optional[List[str]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AnalysisTriggerResponse(BaseModel):
    message: str
    analysis: Optional[AnalysisResponse] = None
