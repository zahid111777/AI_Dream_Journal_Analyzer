import json
import logging
from datetime import timedelta, date
from typing import Optional
from sqlalchemy.orm import Session

from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from services.encryption_service import decrypt_dream
from services.llm_service import llm_service

logger = logging.getLogger(__name__)

ANALYSIS_SYSTEM_PROMPT = """You are a dream analysis assistant combining modern psychology with symbolic interpretation. Analyze this dream entry.

Important:
- Be thoughtful and reflective, never definitive or clinical
- Frame interpretations as possibilities, not facts
- Never diagnose any psychological condition
- Acknowledge that dream meaning is subjective and personal"""

ANALYSIS_USER_TEMPLATE = """Dream text:
{dream_content}

Dream metadata:
- Type: {dream_type}
- Emotions felt: {emotions}
- Vividness: {vividness}/5

Previous dream themes from this user (for pattern detection):
{recent_themes}

Return ONLY valid JSON:
{{
  "themes": ["theme1", "theme2", "theme3"],
  "symbols": [
    {{"symbol": "locked door", "meaning": "Blocked access, missed opportunity, or feeling shut out"}},
    {{"symbol": "exam", "meaning": "Fear of evaluation or feeling unprepared"}}
  ],
  "emotional_tone": "anxious|joyful|confused|fearful|peaceful|melancholic|excited|nostalgic",
  "tone_score": -1.0,
  "possible_connection": "A 2-3 sentence interpretation connecting dream themes to possible real-life situations. Be reflective, not definitive.",
  "recurring_elements": ["elements that also appeared in recent dreams"]
}}"""


def get_recent_themes(db: Session, user_id: int) -> str:
    thirty_days_ago = date.today() - timedelta(days=30)
    recent_analyses = (
        db.query(DreamAnalysis)
        .join(DreamEntry)
        .filter(DreamEntry.user_id == user_id, DreamEntry.dream_date >= thirty_days_ago)
        .all()
    )
    all_themes = []
    for a in recent_analyses:
        if a.themes:
            try:
                themes = json.loads(a.themes)
                all_themes.extend(themes)
            except json.JSONDecodeError:
                pass
    if not all_themes:
        return "No previous dream data available."
    return ", ".join(set(all_themes))


def analyze_dream(db: Session, dream: DreamEntry, preferred_provider: str = "auto") -> Optional[DreamAnalysis]:
    content = decrypt_dream(dream.content_encrypted)
    emotions = json.loads(dream.emotions) if dream.emotions else []
    recent_themes = get_recent_themes(db, dream.user_id)

    # Truncate for analysis if very long
    analysis_content = content
    words = content.split()
    if len(words) > 3000:
        analysis_content = " ".join(words[:3000])

    prompt = ANALYSIS_USER_TEMPLATE.format(
        dream_content=analysis_content,
        dream_type=dream.dream_type,
        emotions=", ".join(emotions) if emotions else "not specified",
        vividness=dream.vividness,
        recent_themes=recent_themes,
    )

    result = llm_service.call_llm(prompt, system_prompt=ANALYSIS_SYSTEM_PROMPT, preferred_provider=preferred_provider)
    if not result:
        logger.error(f"LLM call failed for dream {dream.id}")
        return None

    try:
        # Strip markdown code block markers if present
        cleaned = result.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
        if cleaned.startswith("json"):
            cleaned = cleaned[4:].strip()

        data = json.loads(cleaned)
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse LLM analysis response: {e}\nResponse: {result[:500]}")
        return None

    analysis = DreamAnalysis(
        dream_id=dream.id,
        themes=json.dumps(data.get("themes", [])),
        symbols=json.dumps(data.get("symbols", [])),
        emotional_tone=data.get("emotional_tone", "unknown"),
        tone_score=float(data.get("tone_score", 0.0)),
        possible_connection=data.get("possible_connection", ""),
        recurring_elements=json.dumps(data.get("recurring_elements", [])),
    )

    existing = db.query(DreamAnalysis).filter(DreamAnalysis.dream_id == dream.id).first()
    if existing:
        db.delete(existing)
        db.flush()

    db.add(analysis)
    dream.is_analyzed = True
    db.commit()
    db.refresh(analysis)

    return analysis
