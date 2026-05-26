import json
import logging
from datetime import date
from collections import Counter
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from models.dream_pattern import DreamPattern
from models.monthly_report import MonthlyReport
from models.user import User
from services.llm_service import llm_service

logger = logging.getLogger(__name__)

REPORT_PROMPT = """Generate a monthly dream report for this user.

Month: {month}/{year}
Total dreams logged: {count}

Dream data summary:
- Nightmare count: {nightmares}
- Pleasant count: {pleasant}
- Lucid count: {lucid}
- Average vividness: {avg_vividness:.1f}
- Most common emotions: {top_emotions}
- Most common themes: {top_themes}
- Most common symbols: {top_symbols}
- Active patterns: {active_patterns}
- Streak: {current_streak} nights

Write a 200-300 word monthly dream report structured as:
1. Overview — summary of dream activity this month
2. Emotional Landscape — dominant emotions and shifts
3. Recurring Themes — what keeps appearing and possible significance
4. Notable Patterns — any concerning or interesting trends
5. Reflection Prompt — one thoughtful question for the user to consider

Be warm, reflective, curious. Never clinical or diagnostic.
Include specific numbers from the data.

Return plain text (not JSON)."""


def generate_monthly_report(db: Session, user: User, month: int, year: int) -> Optional[MonthlyReport]:
    dreams = (
        db.query(DreamEntry)
        .filter(
            DreamEntry.user_id == user.id,
            func.strftime("%m", DreamEntry.dream_date) == f"{month:02d}",
            func.strftime("%Y", DreamEntry.dream_date) == str(year),
        )
        .all()
    )

    if len(dreams) < 10:
        return None

    nightmare_count = sum(1 for d in dreams if d.dream_type == "nightmare")
    pleasant_count = sum(1 for d in dreams if d.dream_type == "pleasant")
    lucid_count = sum(1 for d in dreams if d.dream_type == "lucid")
    avg_vividness = sum(d.vividness for d in dreams) / len(dreams)

    # Gather emotions
    emotion_counter = Counter()
    for d in dreams:
        if d.emotions:
            try:
                for e in json.loads(d.emotions):
                    emotion_counter[e] += 1
            except json.JSONDecodeError:
                pass
    top_emotions_list = [e for e, _ in emotion_counter.most_common(5)]
    dominant_emotion = top_emotions_list[0] if top_emotions_list else "unknown"

    # Gather themes and symbols from analyses
    theme_counter = Counter()
    symbol_counter = Counter()
    for d in dreams:
        if d.analysis:
            if d.analysis.themes:
                try:
                    for t in json.loads(d.analysis.themes):
                        theme_counter[t] += 1
                except json.JSONDecodeError:
                    pass
            if d.analysis.symbols:
                try:
                    for s in json.loads(d.analysis.symbols):
                        sym = s.get("symbol", "") if isinstance(s, dict) else str(s)
                        if sym:
                            symbol_counter[sym] += 1
                except json.JSONDecodeError:
                    pass

    top_themes_list = [t for t, _ in theme_counter.most_common(5)]
    top_symbols_list = [s for s, _ in symbol_counter.most_common(5)]

    # Active patterns
    active_patterns = (
        db.query(DreamPattern)
        .filter(DreamPattern.user_id == user.id, DreamPattern.is_active == True)
        .all()
    )
    pattern_titles = [p.title for p in active_patterns]

    prompt = REPORT_PROMPT.format(
        month=month,
        year=year,
        count=len(dreams),
        nightmares=nightmare_count,
        pleasant=pleasant_count,
        lucid=lucid_count,
        avg_vividness=avg_vividness,
        top_emotions=", ".join(top_emotions_list) if top_emotions_list else "none",
        top_themes=", ".join(top_themes_list) if top_themes_list else "none",
        top_symbols=", ".join(top_symbols_list) if top_symbols_list else "none",
        active_patterns=", ".join(pattern_titles) if pattern_titles else "none",
        current_streak=user.streak_count,
    )

    report_content = llm_service.call_llm(prompt, preferred_provider=user.preferred_provider)

    # Upsert report
    existing = (
        db.query(MonthlyReport)
        .filter(MonthlyReport.user_id == user.id, MonthlyReport.month == month, MonthlyReport.year == year)
        .first()
    )
    if existing:
        existing.report_content = report_content
        existing.dreams_count = len(dreams)
        existing.nightmare_count = nightmare_count
        existing.pleasant_count = pleasant_count
        existing.lucid_count = lucid_count
        existing.dominant_emotion = dominant_emotion
        existing.top_themes = json.dumps(top_themes_list)
        existing.top_symbols = json.dumps(top_symbols_list)
        existing.notable_patterns = json.dumps(pattern_titles)
        existing.average_vividness = avg_vividness
        db.commit()
        db.refresh(existing)
        return existing

    report = MonthlyReport(
        user_id=user.id,
        month=month,
        year=year,
        report_content=report_content,
        dreams_count=len(dreams),
        nightmare_count=nightmare_count,
        pleasant_count=pleasant_count,
        lucid_count=lucid_count,
        dominant_emotion=dominant_emotion,
        top_themes=json.dumps(top_themes_list),
        top_symbols=json.dumps(top_symbols_list),
        notable_patterns=json.dumps(pattern_titles),
        average_vividness=avg_vividness,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
