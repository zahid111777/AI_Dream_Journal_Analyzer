import requests
import logging
import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)


class OpenRouterProvider:
    BASE_URL = "https://openrouter.ai/api/v1/chat/completions"
    DEFAULT_MODEL = "meta-llama/llama-3-70b-instruct:free"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENROUTER_API_KEY")

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key != "your_key_here")

    def call(self, prompt: str, system_prompt: str = "", model: Optional[str] = None, temperature: float = 0.7) -> Optional[str]:
        if not self.is_configured:
            return None
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        try:
            response = requests.post(
                self.BASE_URL,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model or self.DEFAULT_MODEL,
                    "messages": messages,
                    "temperature": temperature,
                },
                timeout=60,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]
        except requests.exceptions.HTTPError as e:
            logger.error(f"OpenRouter API error: {e} - {e.response.text if e.response else ''}")
            if e.response and e.response.status_code == 429:
                raise
            return None
        except Exception as e:
            logger.error(f"OpenRouter provider error: {e}")
            return None
