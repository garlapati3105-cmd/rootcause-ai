from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.services.runtime_policy_engine import RuntimePolicyEngine
from app.services.budget_manager import BudgetManager
from app.core.logger import logger

class RoutingAgent:
    """Specialized runtime agent to select execution strategies and target models."""
    
    def __init__(self, db: Session):
        self.db = db

    def determine_route(
        self,
        severity: str,
        environment: str,
        logs_length: int,
        complexity_score: float,
        complexity_level: str
    ) -> Dict[str, Any]:
        logger.info("RoutingAgent: Evaluating routing policies and cost constraints...")
        
        # 1. Evaluate baseline budget check
        prompt_len_estimate = logs_length + 2000
        # Check defaults for Groq model
        baseline_budget = BudgetManager.evaluate_budget(self.db, prompt_len_estimate, "llama-3.3-70b-versatile")
        budget_exceeded = not baseline_budget["budget_approved"]
        
        # 2. Call Policy Engine
        policy_result = RuntimePolicyEngine.evaluate_policy(
            severity=severity,
            environment=environment,
            logs_length=logs_length,
            budget_exceeded=budget_exceeded
        )
        base_strategy = policy_result["strategy"]
        policy_name = policy_result["policy_name"]
        
        # 3. Call Cost Guard
        cost_guard_res = BudgetManager.execute_cost_guard(
            db=self.db,
            original_strategy=base_strategy,
            expected_cost=baseline_budget["expected_cost"]
        )
        final_strategy = cost_guard_res["final_strategy"]
        
        # 4. Map Model Selection and routing parameters
        # Determine model
        if final_strategy == "Fast Mode":
            selected_model = "llama-3.1-8b-instant"
            routing_reason = "Routed to cost-optimized Llama-3.1-8B model."
            confidence = 80.0
        elif final_strategy == "Premium Mode":
            selected_model = "llama-3.3-70b-versatile"
            routing_reason = "Routed to high-reasoning Llama-3.3-70B model."
            confidence = 96.0
        else: # Balanced Mode (Cascade routing active)
            selected_model = "llama-3.1-8b-instant+llama-3.3-70b-versatile"
            routing_reason = "Routed to cascade optimizer verification stream."
            confidence = 88.0

        # Adjust routing reasons if Cost Guard or Policies triggered updates
        reasons_list = policy_result["reasons"]
        if cost_guard_res["downgraded"]:
            reasons_list.append(cost_guard_res["reason"])
            routing_reason = f"Cost Guard downgrading applied: {cost_guard_res['reason']}"

        # Generate Explainability reasons
        # Check reasons checklist
        explain_reasons = []
        if complexity_level in ["High", "Critical"]:
            explain_reasons.append("✓ High Complexity Incident")
        else:
            explain_reasons.append("✓ Simple/Standard Complexity")
            
        if environment.lower() in ["prod", "production"]:
            explain_reasons.append("✓ Production Environment")
        else:
            explain_reasons.append("✓ Development / Non-prod Environment")
            
        if not budget_exceeded:
            explain_reasons.append("✓ Budget Available")
        else:
            explain_reasons.append("⚠ Budget Exceeded Warning")
            
        explain_reasons.append(f"✓ Target Confidence {confidence}% Required")
        
        return {
            "selected_model": selected_model,
            "original_strategy": base_strategy,
            "final_strategy": final_strategy,
            "routing_reason": routing_reason,
            "runtime_confidence": confidence,
            "policy_name": policy_name,
            "policy_reasons": reasons_list,
            "explain_reasons": explain_reasons,
            "expected_cost": baseline_budget["expected_cost"],
            "cost_guard_details": cost_guard_res,
            "budget_exceeded": budget_exceeded
        }
