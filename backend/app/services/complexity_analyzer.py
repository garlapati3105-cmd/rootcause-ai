from app.runtime_agents.complexity_agent import ComplexityAgent

class ComplexityAnalyzer:
    """Service wrapper for log complexity analysis. Delegates to ComplexityAgent."""
    
    @classmethod
    def analyze_complexity(cls, title: str, logs: str, service: str, severity: str, environment: str) -> dict:
        return ComplexityAgent.analyze(
            title=title,
            logs=logs,
            service=service,
            severity=severity,
            environment=environment
        )
