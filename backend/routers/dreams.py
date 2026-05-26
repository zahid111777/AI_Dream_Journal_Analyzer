from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import Optional
import json

from database import get_db
from models.user import User
from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from schemas.dream import DreamCreate, DreamUpdate, DreamResponse, DreamListResponse, AnalysisBrief
from services.auth_service import get_current_user
from services.encryption_service import encrypt_dream, decrypt_dream

router = APIRouter(prefix="/dreams", tags=["Dreams"])


def _dream_to_response(dream: DreamEntry, include_analysis: bool = True) -> DreamResponse:
    content = decrypt_dream(dream.content_encrypted)
    emotions = json.loads(dream.emotions) if dream.emotions else None
    tags = json.loads(dream.tags) if dream.tags else None

    analysis_brief = None
    if include_analysis and dream.analysis:
        themes = json.loads(dream.analysis.themes) if dream.analysis.themes else None
        analysis_brief = AnalysisBrief(
            emotional_tone=dream.analysis.emotional_tone,
            tone_score=dream.analysis.tone_score,
            themes=themes,
        )

    return DreamResponse(
        id=dream.id,
        user_id=dream.user_id,
        content=content,
        dream_date=dream.dream_date,
        dream_type=dream.dream_type,
        vividness=dream.vividness,
        emotions=emotions,
        tags=tags,
        sleep_duration_hours=dream.sleep_duration_hours,
        is_analyzed=dream.is_analyzed,
        created_at=dream.created_at,
        analysis=analysis_brief,
    )


def _update_streak(user: User, dream_date: date, db: Session):
    yesterday = dream_date - timedelta(days=1)
    yesterday_dream = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == user.id, DreamEntry.dream_date == yesterday)
        .first()
    )
    if yesterday_dream:
        user.streak_count += 1
    else:
        user.streak_count = 1

    if user.streak_count > user.longest_streak:
        user.longest_streak = user.streak_count


@router.post("", response_model=DreamResponse, status_code=status.HTTP_201_CREATED)
def create_dream(data: DreamCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == current_user.id, DreamEntry.dream_date == data.dream_date)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You've already logged a dream for this date. Would you like to edit it?",
        )

    content_to_store = data.content
    if len(data.content.split()) > 5000:
        content_to_store = " ".join(data.content.split()[:5000])

    encrypted_content = encrypt_dream(content_to_store)

    dream = DreamEntry(
        user_id=current_user.id,
        content_encrypted=encrypted_content,
        dream_date=data.dream_date,
        dream_type=data.dream_type,
        vividness=data.vividness,
        emotions=json.dumps(data.emotions) if data.emotions else None,
        tags=json.dumps(data.tags) if data.tags else None,
        sleep_duration_hours=data.sleep_duration_hours,
    )
    db.add(dream)

    _update_streak(current_user, data.dream_date, db)

    db.commit()
    db.refresh(dream)

    return _dream_to_response(dream)


@router.put("/{dream_id}", response_model=DreamResponse)
def update_dream(
    dream_id: int,
    data: DreamUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == current_user.id).first()
    if not dream:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dream not found")

    if data.content is not None:
        dream.content_encrypted = encrypt_dream(data.content)
    if data.dream_type is not None:
        dream.dream_type = data.dream_type
    if data.vividness is not None:
        dream.vividness = data.vividness
    if data.emotions is not None:
        dream.emotions = json.dumps(data.emotions)
    if data.tags is not None:
        dream.tags = json.dumps(data.tags)
    if data.sleep_duration_hours is not None:
        dream.sleep_duration_hours = data.sleep_duration_hours

    db.commit()
    db.refresh(dream)
    return _dream_to_response(dream)


@router.get("", response_model=DreamListResponse)
def list_dreams(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    dream_type: Optional[str] = None,
    emotion: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(DreamEntry).filter(DreamEntry.user_id == current_user.id)

    if dream_type:
        query = query.filter(DreamEntry.dream_type == dream_type)
    if emotion:
        query = query.filter(DreamEntry.emotions.contains(emotion))

    query = query.order_by(DreamEntry.dream_date.desc())
    total = query.count()

    dreams = query.offset((page - 1) * per_page).limit(per_page).all()

    dream_responses = []
    for dream in dreams:
        resp = _dream_to_response(dream)
        if search:
            if search.lower() not in resp.content.lower():
                continue
        dream_responses.append(resp)

    if search:
        total = len(dream_responses)

    return DreamListResponse(dreams=dream_responses, total=total, page=page, per_page=per_page)


@router.get("/today", response_model=Optional[DreamResponse])
def get_today_dream(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today = date.today()
    dream = (
        db.query(DreamEntry)
        .filter(DreamEntry.user_id == current_user.id, DreamEntry.dream_date == today)
        .first()
    )
    if not dream:
        return None
    return _dream_to_response(dream)


@router.get("/{dream_id}", response_model=DreamResponse)
def get_dream(dream_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == current_user.id).first()
    if not dream:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dream not found")
    return _dream_to_response(dream)


@router.delete("/{dream_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dream(dream_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == current_user.id).first()
    if not dream:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dream not found")
    db.delete(dream)
    db.commit()
