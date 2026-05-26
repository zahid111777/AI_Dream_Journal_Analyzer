import json
import logging
from datetime import date, timedelta
from typing import Optional
from collections import Counter
from sqlalchemy.orm import Session

from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from models.dream_pattern import DreamPattern
from models.user import User
from services.encryption_service import decrypt_dream
from services.llm_service import llm_service

logger = logging.getLogger(__name__)

PATTERN_DESCRIPTION_PROMPT = """A recurring pattern has been detected in this user's dreams.

Pattern type: {pattern_type}
Details: {pattern_details}
Related dream excerpts: {dream_excerpts}

Write a brief, warm, reflective description (3-4 sentences) of this pattern. Suggest what it might indicate and what the user might reflect on. Be supportive, not alarming.

Do NOT diagnose. Frame as observation and invitation for reflection.

Return plain text (not JSON)."""


def detect_patterns(db: Session, user: User) -> list[DreamPattern]:
    ninety_days_ago = date.today() - timedelta(days=90)
    dreams = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == user.id, DreamEntry.dream_date >= ninety_days_ago, DreamEntry.is_analyzed == True)
        .order_by(DreamEntry.dream_date.desc())
        .all()
    )

    if len(dreams) < 7:
        return []

    analyses = []
    for dream in dreams:
        if dream.analysis:
            analyses.append((dream, dream.analysis))

    new_patterns = []

    # 1. Recurring themes (3+ occurrences)
    theme_counter = Counter()
    theme_dreams = {}
    for dream, analysis in analyses:
        if analysis.themes:
            try:
                themes = json.loads(analysis.themes)
                for theme in themes:
                    theme_lower = theme.lower()
                    theme_counter[theme_lower] += 1
                    theme_dreams.setdefault(theme_lower, []).append(dream.id)
            except json.JSONDecodeError:
                pass

    for theme, count in theme_counter.items():
        if count >= 3:
            existing = (
                db.query(DreamPattern)
                .filter(
                    DreamPattern.user_id == user.id,
                    DreamPattern.pattern_type == "recurring_theme",
                    DreamPattern.title.ilike(f"%{theme}%"),
                    DreamPattern.is_active == True,
                )
                .first()
            )
            if existing:
                existing.occurrences = count
                existing.related_dreams = json.dumps(theme_dreams[theme][:10])
                continue

            pattern = _create_pattern(
                db, user, "recurring_theme",
                f"Recurring theme: {theme}",
                theme_dreams[theme][:10],
                count, dreams,
                f"The theme '{theme}' has appeared in {count} dreams over the past 90 days.",
            )
            if pattern:
                new_patterns.append(pattern)

    # 2. Recurring symbols (3+ occurrences)
    symbol_counter = Counter()
    symbol_dreams = {}
    for dream, analysis in analyses:
        if analysis.symbols:
            try:
                symbols = json.loads(analysis.symbols)
                for s in symbols:
                    sym = s.get("symbol", "").lower() if isinstance(s, dict) else str(s).lower()
                    if sym:
                        symbol_counter[sym] += 1
                        symbol_dreams.setdefault(sym, []).append(dream.id)
            except json.JSONDecodeError:
                pass

    for symbol, count in symbol_counter.items():
        if count >= 3:
            existing = (
                db.query(DreamPattern)
                .filter(
                    DreamPattern.user_id == user.id,
                    DreamPattern.pattern_type == "recurring_symbol",
                    DreamPattern.title.ilike(f"%{symbol}%"),
                    DreamPattern.is_active == True,
                )
                .first()
            )
            if existing:
                existing.occurrences = count
                existing.related_dreams = json.dumps(symbol_dreams[symbol][:10])
                continue

            pattern = _create_pattern(
                db, user, "recurring_symbol",
                f"Recurring symbol: {symbol}",
                symbol_dreams[symbol][:10],
                count, dreams,
                f"The symbol '{symbol}' has appeared in {count} dreams over the past 90 days.",
            )
            if pattern:
                new_patterns.append(pattern)

    # 3. Emotional trend (consistent negative tone for 7+ days)
    recent_seven = [(d, a) for d, a in analyses if d.dream_date >= date.today() - timedelta(days=7)]
    if len(recent_seven) >= 3:
        negative_count = sum(1 for _, a in recent_seven if a.tone_score is not None and a.tone_score < -0.3)
        if negative_count >= len(recent_seven) * 0.7:
            existing = (
                db.query(DreamPattern)
                .filter(
                    DreamPattern.user_id == user.id,
                    DreamPattern.pattern_type == "emotional_trend",
                    DreamPattern.is_active == True,
                )
                .first()
            )
            if not existing:
                dream_ids = [d.id for d, _ in recent_seven]
                pattern = _create_pattern(
                    db, user, "emotional_trend",
                    "Sustained negative emotional tone",
                    dream_ids, negative_count, dreams,
                    f"Your dreams have had a consistently negative emotional tone for the past week ({negative_count} of {len(recent_seven)} dreams).",
                )
                if pattern:
                    new_patterns.append(pattern)

    # 4. Nightmare cluster (3+ nightmares in 7 days)
    seven_days_ago = date.today() - timedelta(days=7)
    recent_nightmares = [d for d in dreams if d.dream_type == "nightmare" and d.dream_date >= seven_days_ago]
    if len(recent_nightmares) >= 3:
        existing = (
            db.query(DreamPattern)
            .filter(
                DreamPattern.user_id == user.id,
                DreamPattern.pattern_type == "nightmare_cluster",
                DreamPattern.is_active == True,
            )
            .first()
        )
        if not existing:
            nightmare_ids = [d.id for d in recent_nightmares]
            pattern = _create_pattern(
                db, user, "nightmare_cluster",
                "Nightmare cluster detected",
                nightmare_ids, len(recent_nightmares), dreams,
                f"You've had {len(recent_nightmares)} nightmares in the past 7 days.",
            )
            if pattern:
                new_patterns.append(pattern)

    # 5. Frequency change (significant drop)
    if len(dreams) >= 14:
        first_half = [d for d in dreams if d.dream_date < date.today() - timedelta(days=7)]
        second_half = [d for d in dreams if d.dream_date >= date.today() - timedelta(days=7)]
        if first_half:
            first_rate = len(first_half) / max(1, (date.today() - timedelta(days=7) - ninety_days_ago).days) * 7
            second_rate = len(second_half)
            if first_rate >= 5 and second_rate < 2:
                existing = (
                    db.query(DreamPattern)
                    .filter(
                        DreamPattern.user_id == user.id,
                        DreamPattern.pattern_type == "frequency_change",
                        DreamPattern.is_active == True,
                    )
                    .first()
                )
                if not existing:
                    pattern = _create_pattern(
                        db, user, "frequency_change",
                        "Dream logging frequency dropped",
                        [], 1, dreams,
                        f"Your dream logging dropped from ~{first_rate:.0f}/week to {second_rate}/week.",
                    )
                    if pattern:
                        new_patterns.append(pattern)

    db.commit()
    return new_patterns


def _create_pattern(
    db: Session, user: User, pattern_type: str, title: str,
    dream_ids: list[int], occurrences: int, dreams: list, details: str,
) -> Optional[DreamPattern]:
    # Get dream excerpts for AI description
    excerpts = []
    for dream in dreams:
        if dream.id in dream_ids:
            try:
                content = decrypt_dream(dream.content_encrypted)
                excerpts.append(content[:200])
            except Exception:
                pass
    excerpts_text = "\n---\n".join(excerpts[:5]) if excerpts else "No excerpts available."

    description = None
    try:
        prompt = PATTERN_DESCRIPTION_PROMPT.format(
            pattern_type=pattern_type,
            pattern_details=details,
            dream_excerpts=excerpts_text,
        )
        description = llm_service.call_llm(prompt, preferred_provider=user.preferred_provider)
    except Exception as e:
        logger.warning(f"Failed to generate pattern description: {e}")
        description = details

    pattern = DreamPattern(
        user_id=user.id,
        pattern_type=pattern_type,
        title=title,
        description=description or details,
        related_dreams=json.dumps(dream_ids),
        first_detected=date.today(),
        occurrences=occurrences,
    )
    db.add(pattern)
    return pattern
