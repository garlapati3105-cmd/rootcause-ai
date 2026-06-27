import time
from typing import Dict, Any, Optional
import groq
from groq import Groq
from app.core.exceptions import AdapterError
from app.core.logger import logger

class GroqAdapter:
    """Adapter class wrapping connections and interactions with Groq SDK."""
    
    def __init__(self, api_key: str):
        if not api_key or api_key == "gsk_mock_api_key_placeholder":
            logger.warning("Groq API Key is empty or placeholder. Adapter calls will fail if AI_PROVIDER=groq.")
        self.api_key = api_key
        try:
            self.client = Groq(api_key=api_key)
        except Exception as e:
            raise AdapterError("groq", f"Failed to initialize Groq client: {str(e)}")

    def generate_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        model: str = "llama-3.3-70b-versatile",
        temperature: float = 0.0,
        max_tokens: int = 4096,
        response_format: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Generates completions via the Groq SDK with retry rules for transient errors.
        Never exposes raw Groq SDK objects to calling services.
        """
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        kwargs = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        if response_format:
            kwargs["response_format"] = response_format

        max_retries = 3
        backoff = 1.0  # seconds

        for attempt in range(1, max_retries + 1):
            try:
                logger.info(f"GroqAdapter: Generating completion (Attempt {attempt}/{max_retries}) using model '{model}'")
                start_time = time.time()
                response = self.client.chat.completions.create(**kwargs)
                duration_ms = int((time.time() - start_time) * 1000)

                # Extract response text
                text = response.choices[0].message.content

                # Retrieve tokens usage metadata
                usage = getattr(response, "usage", None)
                prompt_tokens = getattr(usage, "prompt_tokens", 0) if usage else 0
                completion_tokens = getattr(usage, "completion_tokens", 0) if usage else 0
                total_tokens = getattr(usage, "total_tokens", 0) if usage else 0

                return {
                    "text": text,
                    "model": model,
                    "execution_time_ms": duration_ms,
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                    "total_tokens": total_tokens
                }

            except (groq.APIConnectionError, groq.APITimeoutError) as e:
                logger.warning(f"Groq transient network error (Attempt {attempt}/{max_retries}): {str(e)}")
                if attempt == max_retries:
                    raise AdapterError("groq", f"Network connection to Groq failed or timed out: {str(e)}")
                time.sleep(backoff * attempt)

            except groq.RateLimitError as e:
                logger.warning(f"Groq rate limit exceeded (Attempt {attempt}/{max_retries}): {str(e)}")
                if attempt == max_retries:
                    raise AdapterError("groq", f"Groq API rate limit exceeded: {str(e)}")
                time.sleep(backoff * attempt * 2)

            except groq.AuthenticationError as e:
                logger.error(f"Groq authentication error: {str(e)}")
                raise AdapterError("groq", f"Authentication failed: Invalid Groq API Key. {str(e)}")

            except groq.BadRequestError as e:
                logger.error(f"Groq bad request error: {str(e)}")
                raise AdapterError("groq", f"Invalid request configuration sent to Groq: {str(e)}")

            except groq.APIError as e:
                logger.error(f"Groq API returned an error: {str(e)}")
                if attempt == max_retries:
                    raise AdapterError("groq", f"Groq API returned an error: {str(e)}")
                time.sleep(backoff * attempt)

            except Exception as e:
                logger.exception(f"Unexpected error calling Groq API: {str(e)}")
                raise AdapterError("groq", f"Unexpected error during completion generation: {str(e)}")
