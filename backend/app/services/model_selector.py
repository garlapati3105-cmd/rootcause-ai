class ModelSelector:
    """Service to evaluate complexities, budgets, and priority policies to select target LLM models."""

    @classmethod
    def select_model(
        cls,
        complexity_score: float,
        budget_approved: bool,
        severity: str,
        predicted_latency_ms: float
    ) -> dict:
        # Determine priority
        if severity.lower() in ["critical", "fatal"]:
            priority = "Critical"
        elif severity.lower() in ["high", "major"]:
            priority = "High"
        else:
            priority = "Normal"
            
        # Determine model and strategy presets
        if not budget_approved:
            selected_model = "llama-3.1-8b-instant"
            execution_strategy = "Fast Mode"
            routing_reason = "Budget limits exceeded. Forcing cost-optimized execution."
            confidence = 65.0
        elif complexity_score < 30.0:
            selected_model = "llama-3.1-8b-instant"
            execution_strategy = "Fast Mode"
            routing_reason = "Low complexity incident suitable for fast execution."
            confidence = 80.0
        elif complexity_score < 75.0:
            selected_model = "llama-3.1-8b-instant+llama-3.3-70b-versatile"
            execution_strategy = "Balanced Mode"
            routing_reason = "Medium complexity incident routed through cascade verification."
            confidence = 88.0
        else:
            selected_model = "llama-3.3-70b-versatile"
            execution_strategy = "Premium Mode"
            routing_reason = "High complexity production incident requiring maximum SRE reasoning."
            confidence = 96.0

        return {
            "selected_model": selected_model,
            "execution_strategy": execution_strategy,
            "routing_reason": routing_reason,
            "runtime_confidence": confidence,
            "priority_level": priority
        }
