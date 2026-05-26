from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from schemas.llm import ProviderStatusResponse, ProviderUpdateRequest, ProviderTestRequest, ProviderTestResponse
from services.auth_service import get_current_user
from services.llm_service import llm_service
from services.encryption_service import encrypt_dream, decrypt_dream

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("/providers", response_model=ProviderStatusResponse)
def get_providers(current_user: User = Depends(get_current_user)):
    status = llm_service.get_provider_status()

    # Check if user has personal keys
    if current_user.encrypted_groq_key:
        status["groq"] = True
    if current_user.encrypted_openrouter_key:
        status["openrouter"] = True
    if current_user.encrypted_openai_key:
        status["openai"] = True
    if current_user.encrypted_gemini_key:
        status["gemini"] = True

    available = [k for k, v in status.items() if v]
    active = current_user.preferred_provider if current_user.preferred_provider != "auto" else (available[0] if available else "none")

    return ProviderStatusResponse(providers=status, active_provider=active)


@router.put("/providers")
def update_providers(
    data: ProviderUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if data.groq_api_key is not None:
        current_user.encrypted_groq_key = encrypt_dream(data.groq_api_key) if data.groq_api_key else None
    if data.openrouter_api_key is not None:
        current_user.encrypted_openrouter_key = encrypt_dream(data.openrouter_api_key) if data.openrouter_api_key else None
    if data.openai_api_key is not None:
        current_user.encrypted_openai_key = encrypt_dream(data.openai_api_key) if data.openai_api_key else None
    if data.gemini_api_key is not None:
        current_user.encrypted_gemini_key = encrypt_dream(data.gemini_api_key) if data.gemini_api_key else None
    if data.preferred_provider is not None:
        current_user.preferred_provider = data.preferred_provider

    db.commit()
    return {"message": "Provider settings updated"}


@router.post("/providers/test", response_model=ProviderTestResponse)
def test_provider(data: ProviderTestRequest, current_user: User = Depends(get_current_user)):
    valid_providers = {"groq", "openrouter", "openai", "gemini"}
    if data.provider not in valid_providers:
        raise HTTPException(status_code=400, detail=f"Invalid provider: {data.provider}")

    success = llm_service.test_provider(data.provider)
    return ProviderTestResponse(
        provider=data.provider,
        success=success,
        message="Provider is working correctly" if success else "Provider test failed. Check your API key.",
    )
