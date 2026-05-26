from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ReportResponse(BaseModel):
    id: int
    user_id: int
    month: int
    year: int
    report_content: Optional[str] = None
    dreams_count: int
    nightmare_count: int
    pleasant_count: int
    lucid_count: int
    dominant_emotion: Optional[str] = None
    top_themes: Optional[List[str]] = None
    top_symbols: Optional[List[str]] = None
    notable_patterns: Optional[List[str]] = None
    average_vividness: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ReportListResponse(BaseModel):
    reports: List[ReportResponse]
    total: int


class ReportGenerateRequest(BaseModel):
    month: int
    year: int
