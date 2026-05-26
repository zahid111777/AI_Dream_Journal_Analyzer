import json
import logging
from datetime import timedelta, date
from typing import Optional
from sqlalchemy.orm import Session

from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from models.chat_message import ChatMessage
from models.user import User
from services.encryption_service import decrypt_dream
from services.llm_service import llm_service

logger = logging.getLogger(__name__)

CHAT_SYSTEM_PROMPT = """You are a thoughtful dream discussion companion. The user wants to explore and understand their dreams.

You have access to their dream history:
{recent_dreams_summary}

{specific_dream_section}

Rules:
- Be reflective and curious, ask thoughtful questions back
- Offer possible interpretations but always say "this could mean" not "this means"
- Connect themes across multiple dreams when relevant
- Never diagnose any psychological condition
- If they describe recurring nightmares lasting 2+ weeks, gently suggest speaking with a professional
- Keep responses to 3-5 sentences
- Be warm and supportive"""


def get_recent_dreams_summary(db: Session, user_id: int) -> str:
    thirty_days_ago = date.today() - timedelta(days=30)
    dreams = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == user_id, DreamEntry.dream_date >= thirty_days_ago)
        .order_by(DreamEntry.dream_date.desc())
        .limit(15)
        .all()
    )

    if not dreams:
        return "No recent dream data available."

    summaries = []
    for dream in dreams:
        emotions = json.loads(dream.emotions) if dream.emotions else []
        themes = []
        if dream.analysis and dream.analysis.themes:
            try:
                themes = json.loads(dream.analysis.themes)
            except json.JSONDecodeError:
                pass
        summaries.append(
            f"- {dream.dream_date}: Type={dream.dream_type}, Emotions={', '.join(emotions)}, "
            f"Themes={', '.join(themes)}, Vividness={dream.vividness}/5"
        )
    return "\n".join(summaries)


def chat_with_ai(
    db: Session,
    user: User,
    user_message: str,
    dream_id: Optional[int] = None,
) -> str:
    recent_summary = get_recent_dreams_summary(db, user.id)

    specific_section = ""
    if dream_id:
        dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == user.id).first()
        if dream:
            content = decrypt_dream(dream.content_encrypted)
            specific_section = f"The user is asking about this specific dream:\n{content[:2000]}"

    system = CHAT_SYSTEM_PROMPT.format(
        recent_dreams_summary=recent_summary,
        specific_dream_section=specific_section,
    )

    # Get recent conversation context
    recent_messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == user.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(10)
        .all()
    )
    recent_messages.reverse()

    conversation = ""
    for msg in recent_messages:
        role = "User" if msg.role == "user" else "Assistant"
        conversation += f"{role}: {msg.content}\n"
    conversation += f"User: {user_message}\n"

    full_prompt = f"Conversation so far:\n{conversation}\n\nRespond to the user's latest message."

    response = llm_service.call_llm(full_prompt, system_prompt=system, preferred_provider=user.preferred_provider)
    return response or "I'm sorry, I couldn't process your message right now. Please try again later."
