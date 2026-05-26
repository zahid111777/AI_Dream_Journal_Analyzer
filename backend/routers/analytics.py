from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date

from database import get_db
from models.user import User
from schemas.analytics import (
    FrequencyDataPoint, EmotionDistribution, ThemeFrequency, SymbolFrequency,
    DreamTypeDistribution, TrendDataPoint, DayOfWeekDistribution, StreakInfo,
)
from services.auth_service import get_current_user
from services.analytics_service import (
    get_frequency_data, get_emotion_distribution, get_theme_frequency,
    get_symbol_frequency, get_dream_type_distribution, get_vividness_trend,
    get_tone_trend, get_day_of_week_distribution, get_streak_info,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def _parse_period(period: str) -> int:
    if period == "90d":
        return 90
    return 30


@router.get("/frequency", response_model=list[FrequencyDataPoint])
def frequency(
    year: int = Query(default=date.today().year),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_frequency_data(db, current_user.id, year)


@router.get("/emotions", response_model=list[EmotionDistribution])
def emotions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_emotion_distribution(db, current_user.id)


@router.get("/themes", response_model=list[ThemeFrequency])
def themes(
    period: str = Query("30d"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_theme_frequency(db, current_user.id, _parse_period(period))


@router.get("/symbols", response_model=list[SymbolFrequency])
def symbols(
    period: str = Query("30d"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_symbol_frequency(db, current_user.id, _parse_period(period))


@router.get("/types", response_model=list[DreamTypeDistribution])
def dream_types(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_dream_type_distribution(db, current_user.id)


@router.get("/vividness", response_model=list[TrendDataPoint])
def vividness(
    period: str = Query("30d"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_vividness_trend(db, current_user.id, _parse_period(period))


@router.get("/tone-trend", response_model=list[TrendDataPoint])
def tone_trend(
    period: str = Query("30d"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_tone_trend(db, current_user.id, _parse_period(period))


@router.get("/day-of-week", response_model=list[DayOfWeekDistribution])
def day_of_week(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_day_of_week_distribution(db, current_user.id)


@router.get("/streak", response_model=StreakInfo)
def streak(current_user: User = Depends(get_current_user)):
    return get_streak_info(current_user)
