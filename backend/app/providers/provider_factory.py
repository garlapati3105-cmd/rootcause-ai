from app.core.config import settings
from app.providers.base_provider import BaseProvider
from app.providers.mock_provider import MockProvider
from app.providers.groq_provider import GroqProvider
from app.adapters.groq_adapter import GroqAdapter

class ProviderFactory:
    """Factory utility resolving AI diagnostics engine providers based on application configuration."""
    
    @staticmethod
    def get_provider() -> BaseProvider:
        provider_name = settings.AI_PROVIDER.lower()
        
        if provider_name == "mock":
            return MockProvider()
        elif provider_name == "groq":
            # Instantiate Groq dependencies and pass them into the provider
            adapter = GroqAdapter(api_key=settings.GROQ_API_KEY)
            return GroqProvider(adapter=adapter)
        else:
            raise ValueError(
                f"Unknown AI Provider configuration: '{settings.AI_PROVIDER}'. "
                f"Supported keys are: 'mock', 'groq'."
            )
