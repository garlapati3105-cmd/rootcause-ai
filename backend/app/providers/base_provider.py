from abc import ABC, abstractmethod
from typing import Dict, Any, List

class BaseProvider(ABC):
    """Abstract Base Class defining consistent contracts for all AI diagnostics engines."""

    @abstractmethod
    def analyze_incident(
        self,
        title: str,
        service: str,
        environment: str,
        severity: str,
        tags: List[str],
        logs: str
    ) -> Dict[str, Any]:
        """Isolates the root-cause, builds resolutions checklists, and returns diagnostic results."""
        pass
