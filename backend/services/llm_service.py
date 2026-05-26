import logging
import time
from typing import Optional

from services.groq_provider import GroqProvider
from services.openrouter_provider import OpenRouterProvider
from services.openai_provider import OpenAIProvider
from services.gemini_provider import GeminiProvider

logger = logging.getLogger(__name__)

PROVIDER_PRIORITY = ["groq", "openrouter", "gemini", "openai"]


class LLMService:
    def __init__(self):
        self.providers = {
            "groq": GroqProvider(),
            "openrouter": OpenRouterProvider(),
            "openai": OpenAIProvider(),
            "gemini": GeminiProvider(),
        }

    def get_available_providers(self) -> list[str]:
        return [name for name, provider in self.providers.items() if provider.is_configured]

    def get_provider_status(self) -> dict:
        return {name: provider.is_configured for name, provider in self.providers.items()}

    def call_llm(
        self,
        prompt: str,
        system_prompt: str = "",
        preferred_provider: str = "auto",
        temperature: float = 0.7,
        max_retries: int = 2,
    ) -> Optional[str]:
        if preferred_provider != "auto" and preferred_provider in self.providers:
            provider = self.providers[preferred_provider]
            if provider.is_configured:
                result = self._call_with_retry(provider, prompt, system_prompt, temperature, max_retries)
                if result:
                    logger.info(f"LLM call succeeded with preferred provider: {preferred_provider}")
                    return result

        for provider_name in PROVIDER_PRIORITY:
            provider = self.providers[provider_name]
            if not provider.is_configured:
                continue
            result = self._call_with_retry(provider, prompt, system_prompt, temperature, max_retries)
            if result:
                logger.info(f"LLM call succeeded with provider: {provider_name}")
                return result
            logger.warning(f"Provider {provider_name} failed, trying next...")

        logger.error("All LLM providers failed")
        return None

    def _call_with_retry(
        self,
        provider,
        prompt: str,
        system_prompt: str,
        temperature: float,
        max_retries: int,
    ) -> Optional[str]:
        for attempt in range(max_retries + 1):
            try:
                result = provider.call(prompt, system_prompt, temperature=temperature)
                if result:
                    return result
            except Exception as e:
                if "429" in str(e) and attempt < max_retries:
                    wait_time = 2 ** attempt
                    logger.warning(f"Rate limited, retrying in {wait_time}s (attempt {attempt + 1}/{max_retries})")
                    time.sleep(wait_time)
                    continue
                break
        return None

    def test_provider(self, provider_name: str) -> bool:
        if provider_name not in self.providers:
            return False
        provider = self.providers[provider_name]
        if not provider.is_configured:
            return False
        result = provider.call("Reply with exactly: OK", temperature=0.0)
        return result is not None

    def update_provider_key(self, provider_name: str, api_key: str):
        if provider_name in self.providers:
            self.providers[provider_name].api_key = api_key


llm_service = LLMService()
