from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import date


class FrequencyDataPoint(BaseModel):
    date: date
    count: int
    dream_type: Optional[str] = None


class EmotionDistribution(BaseModel):
    emotion: str
    count: int


class ThemeFrequency(BaseModel):
    theme: str
    count: int


class SymbolFrequency(BaseModel):
    symbol: str
    count: int


class DreamTypeDistribution(BaseModel):
    dream_type: str
    count: int


class TrendDataPoint(BaseModel):
    date: date
    value: float


class DayOfWeekDistribution(BaseModel):
    day: str
    count: int


class StreakInfo(BaseModel):
    current_streak: int
    longest_streak: int


class AnalyticsSummary(BaseModel):
    frequency: List[FrequencyDataPoint]
    emotions: List[EmotionDistribution]
    themes: List[ThemeFrequency]
    symbols: List[SymbolFrequency]
    dream_types: List[DreamTypeDistribution]
    vividness_trend: List[TrendDataPoint]
    tone_trend: List[TrendDataPoint]
    day_of_week: List[DayOfWeekDistribution]
    streak: StreakInfo
