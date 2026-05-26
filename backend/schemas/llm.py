from pydantic import BaseModel
from typing import Optional, Dict


class ProviderStatusResponse(BaseModel):
    providers: Dict[str, bool]
    active_provider: str


class ProviderUpdateRequest(BaseModel):
    groq_api_key: Optional[str] = None
    openrouter_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None
    preferred_provider: Optional[str] = None


class ProviderTestRequest(BaseModel):
    provider: str


class ProviderTestResponse(BaseModel):
    provider: str
    success: bool
    message: str
