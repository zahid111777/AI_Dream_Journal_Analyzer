import logging
import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)


class GeminiProvider:
    DEFAULT_MODEL = "gemini-1.5-flash"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key != "your_key_here")

    def _get_url(self, model: str) -> str:
        return f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={self.api_key}"

    def call(self, prompt: str, system_prompt: str = "", model: Optional[str] = None, temperature: float = 0.7) -> Optional[str]:
        if not self.is_configured:
            return None
        import requests

        use_model = model or self.DEFAULT_MODEL
        full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt

        try:
            response = requests.post(
                self._get_url(use_model),
                headers={"Content-Type": "application/json"},
                json={
                    "contents": [{"parts": [{"text": full_prompt}]}],
                    "generationConfig": {"temperature": temperature},
                },
                timeout=60,
            )
            response.raise_for_status()
            data = response.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception as e:
            logger.error(f"Gemini provider error: {e}")
            if hasattr(e, "response") and getattr(e.response, "status_code", None) == 429:
                raise
            return None
