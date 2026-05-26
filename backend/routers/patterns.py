from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json

from database import get_db
from models.user import User
from models.dream_pattern import DreamPattern
from schemas.pattern import PatternResponse, PatternListResponse
from services.auth_service import get_current_user

router = APIRouter(prefix="/patterns", tags=["Patterns"])


def _pattern_to_response(pattern: DreamPattern) -> PatternResponse:
    related = json.loads(pattern.related_dreams) if pattern.related_dreams else None
    return PatternResponse(
        id=pattern.id,
        user_id=pattern.user_id,
        pattern_type=pattern.pattern_type,
        title=pattern.title,
        description=pattern.description,
        related_dreams=related,
        first_detected=pattern.first_detected,
        occurrences=pattern.occurrences,
        is_active=pattern.is_active,
        is_dismissed=pattern.is_dismissed,
        created_at=pattern.created_at,
    )


@router.get("", response_model=PatternListResponse)
def list_patterns(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    patterns = (
        db.query(DreamPattern)
        .filter(DreamPattern.user_id == current_user.id, DreamPattern.is_active == True)
        .order_by(DreamPattern.created_at.desc())
        .all()
    )
    return PatternListResponse(
        patterns=[_pattern_to_response(p) for p in patterns],
        total=len(patterns),
    )


@router.put("/{pattern_id}/dismiss")
def dismiss_pattern(
    pattern_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pattern = (
        db.query(DreamPattern)
        .filter(DreamPattern.id == pattern_id, DreamPattern.user_id == current_user.id)
        .first()
    )
    if not pattern:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pattern not found")

    pattern.is_dismissed = True
    pattern.is_active = False
    db.commit()
    return {"message": "Pattern dismissed"}
