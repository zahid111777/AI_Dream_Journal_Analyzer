import json
from datetime import date, timedelta
from collections import Counter
from sqlalchemy.orm import Session
from sqlalchemy import func

from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from models.user import User
from schemas.analytics import (
    FrequencyDataPoint, EmotionDistribution, ThemeFrequency, SymbolFrequency,
    DreamTypeDistribution, TrendDataPoint, DayOfWeekDistribution, StreakInfo,
)


def get_frequency_data(db: Session, user_id: int, year: int) -> list[FrequencyDataPoint]:
    dreams = (
        db.query(DreamEntry)
        .filter(
            DreamEntry.user_id == user_id,
            func.strftime("%Y", DreamEntry.dream_date) == str(year),
        )
        .all()
    )
    result = []
    for dream in dreams:
        result.append(FrequencyDataPoint(
            date=dream.dream_date,
            count=1,
            dream_type=dream.dream_type,
        ))
    return result


def get_emotion_distribution(db: Session, user_id: int) -> list[EmotionDistribution]:
    dreams = db.query(DreamEntry).filter(DreamEntry.user_id == user_id).all()
    counter = Counter()
    for dream in dreams:
        if dream.emotions:
            try:
                emotions = json.loads(dream.emotions)
                for e in emotions:
                    counter[e.lower()] += 1
            except json.JSONDecodeError:
                pass
    return [EmotionDistribution(emotion=e, count=c) for e, c in counter.most_common(20)]


def get_theme_frequency(db: Session, user_id: int, days: int = 30) -> list[ThemeFrequency]:
    cutoff = date.today() - timedelta(days=days)
    analyses = (
        db.query(DreamAnalysis)
        .join(DreamEntry)
        .filter(DreamEntry.user_id == user_id, DreamEntry.dream_date >= cutoff)
        .all()
    )
    counter = Counter()
    for a in analyses:
        if a.themes:
            try:
                themes = json.loads(a.themes)
                for t in themes:
                    counter[t.lower()] += 1
            except json.JSONDecodeError:
                pass
    return [ThemeFrequency(theme=t, count=c) for t, c in counter.most_common(20)]


def get_symbol_frequency(db: Session, user_id: int, days: int = 30) -> list[SymbolFrequency]:
    cutoff = date.today() - timedelta(days=days)
    analyses = (
        db.query(DreamAnalysis)
        .join(DreamEntry)
        .filter(DreamEntry.user_id == user_id, DreamEntry.dream_date >= cutoff)
        .all()
    )
    counter = Counter()
    for a in analyses:
        if a.symbols:
            try:
                symbols = json.loads(a.symbols)
                for s in symbols:
                    sym = s.get("symbol", "").lower() if isinstance(s, dict) else str(s).lower()
                    if sym:
                        counter[sym] += 1
            except json.JSONDecodeError:
                pass
    return [SymbolFrequency(symbol=s, count=c) for s, c in counter.most_common(30)]


def get_dream_type_distribution(db: Session, user_id: int) -> list[DreamTypeDistribution]:
    results = (
        db.query(DreamEntry.dream_type, func.count(DreamEntry.id))
        .filter(DreamEntry.user_id == user_id)
        .group_by(DreamEntry.dream_type)
        .all()
    )
    return [DreamTypeDistribution(dream_type=dtype, count=count) for dtype, count in results]


def get_vividness_trend(db: Session, user_id: int, days: int = 30) -> list[TrendDataPoint]:
    cutoff = date.today() - timedelta(days=days)
    dreams = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == user_id, DreamEntry.dream_date >= cutoff)
        .order_by(DreamEntry.dream_date)
        .all()
    )
    return [TrendDataPoint(date=d.dream_date, value=float(d.vividness)) for d in dreams]


def get_tone_trend(db: Session, user_id: int, days: int = 30) -> list[TrendDataPoint]:
    cutoff = date.today() - timedelta(days=days)
    results = (
        db.query(DreamEntry.dream_date, DreamAnalysis.tone_score)
        .join(DreamAnalysis)
        .filter(
            DreamEntry.user_id == user_id,
            DreamEntry.dream_date >= cutoff,
            DreamAnalysis.tone_score.isnot(None),
        )
        .order_by(DreamEntry.dream_date)
        .all()
    )
    return [TrendDataPoint(date=d, value=score) for d, score in results]


def get_day_of_week_distribution(db: Session, user_id: int) -> list[DayOfWeekDistribution]:
    dreams = db.query(DreamEntry).filter(DreamEntry.user_id == user_id).all()
    counter = Counter()
    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    for dream in dreams:
        day = dream.dream_date.weekday()
        counter[day_names[day]] += 1
    return [DayOfWeekDistribution(day=d, count=counter.get(d, 0)) for d in day_names]


def get_streak_info(user: User) -> StreakInfo:
    return StreakInfo(current_streak=user.streak_count, longest_streak=user.longest_streak)
