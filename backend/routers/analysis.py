from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json

from database import get_db
from models.user import User
from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from schemas.analysis import AnalysisResponse, AnalysisTriggerResponse, SymbolDetail
from services.auth_service import get_current_user
from services.dream_analysis_service import analyze_dream
from services.pattern_detection_service import detect_patterns

router = APIRouter(prefix="/dreams", tags=["Analysis"])


def _analysis_to_response(analysis: DreamAnalysis) -> AnalysisResponse:
    themes = json.loads(analysis.themes) if analysis.themes else None
    symbols_raw = json.loads(analysis.symbols) if analysis.symbols else None
    symbols = [SymbolDetail(**s) for s in symbols_raw] if symbols_raw else None
    recurring = json.loads(analysis.recurring_elements) if analysis.recurring_elements else None

    return AnalysisResponse(
        id=analysis.id,
        dream_id=analysis.dream_id,
        themes=themes,
        symbols=symbols,
        emotional_tone=analysis.emotional_tone,
        tone_score=analysis.tone_score,
        possible_connection=analysis.possible_connection,
        recurring_elements=recurring,
        created_at=analysis.created_at,
    )


@router.post("/{dream_id}/analyze", response_model=AnalysisTriggerResponse)
def trigger_analysis(
    dream_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == current_user.id).first()
    if not dream:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dream not found")

    available = [name for name, provider in __import__("services.llm_service", fromlist=["llm_service"]).llm_service.providers.items() if provider.is_configured]
    if not available:
        return AnalysisTriggerResponse(
            message="Configure an AI provider to unlock dream analysis.",
            analysis=None,
        )

    analysis = analyze_dream(db, dream, preferred_provider=current_user.preferred_provider)
    if not analysis:
        return AnalysisTriggerResponse(
            message="Analysis could not be completed. It will be retried later.",
            analysis=None,
        )

    # Trigger pattern detection after analysis
    try:
        detect_patterns(db, current_user)
    except Exception:
        pass  # Pattern detection failure shouldn't block analysis response

    return AnalysisTriggerResponse(
        message="Dream analyzed successfully.",
        analysis=_analysis_to_response(analysis),
    )


@router.get("/{dream_id}/analysis", response_model=AnalysisResponse)
def get_analysis(
    dream_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    dream = db.query(DreamEntry).filter(DreamEntry.id == dream_id, DreamEntry.user_id == current_user.id).first()
    if not dream:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dream not found")

    analysis = db.query(DreamAnalysis).filter(DreamAnalysis.dream_id == dream_id).first()
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No analysis found for this dream")

    return _analysis_to_response(analysis)
