from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from datetime import datetime, date
from app.database.models import AITraceLog
from app.core.logger import logger

class BudgetManager:
    """Service to track dollar spending rates, monitor budgets, and execute Cost Guard downgrades."""
    
    DAILY_BUDGET_LIMIT = 5.00  # $5.00 limit

    @classmethod
    def get_todays_spend(cls, db: Session) -> float:
        """Sums up trace cost columns from today."""
        try:
            today_start = datetime.combine(date.today(), datetime.min.time())
            stmt = select(func.sum(AITraceLog.estimated_cost)).where(
                AITraceLog.created_at >= today_start
            )
            res = db.execute(stmt).scalar_one_or_none()
            return float(res) if res is not None else 0.0
        except Exception as e:
            logger.error(f"BudgetManager: Failed to fetch today's spend: {str(e)}")
            return 0.0

    @classmethod
    def evaluate_budget(cls, db: Session, prompt_len: int, selected_model: str) -> Dict[str, Any]:
        """Runs baseline budget calculations."""
        todays_spend = cls.get_todays_spend(db)
        remaining = max(cls.DAILY_BUDGET_LIMIT - todays_spend, 0.0)
        
        # Estimate prompt / completion tokens (roughly 1 token per 4 chars)
        prompt_toks = int(prompt_len / 4.0)
        comp_toks = 500
        
        if "70b" in selected_model.lower():
            # Llama 70B cost rates
            expected_cost = (prompt_toks * 0.59 + comp_toks * 0.79) / 1000000.0
        else:
            # Llama 8B cost rates
            expected_cost = (prompt_toks * 0.05 + comp_toks * 0.08) / 1000000.0
            
        category = "Low" if expected_cost < 0.0001 else "Medium" if expected_cost < 0.001 else "High"
        
        budget_approved = True
        recommendation = "Maintain current strategy"
        
        # If remaining budget is less than expected cost or close to zero, request cost optimized model
        if remaining < expected_cost or remaining < 0.01:
            budget_approved = False
            recommendation = "Downgrade model due to low budget"
            
        return {
            "budget_approved": budget_approved,
            "expected_cost": expected_cost,
            "todays_spend": todays_spend,
            "remaining_budget": remaining,
            "cost_category": category,
            "recommendation": recommendation
        }

    @classmethod
    def execute_cost_guard(cls, db: Session, original_strategy: str, expected_cost: float) -> Dict[str, Any]:
        """Automatically downgrades execution strategies if budgets are constrained."""
        todays_spend = cls.get_todays_spend(db)
        remaining = max(cls.DAILY_BUDGET_LIMIT - todays_spend, 0.0)
        
        final_strategy = original_strategy
        downgraded = False
        reason = "Budget is healthy and approved."
        estimated_savings = 0.0
        
        # Downgrade logic thresholds
        # If remaining budget is low or cost is high, downgrade execution strategy
        if remaining < 0.10: # Critically low budget
            if original_strategy == "Premium Mode":
                final_strategy = "Fast Mode"
                downgraded = True
                reason = "Cost Guard Override: Critically low budget. Premium downgraded to Fast."
                estimated_savings = expected_cost * 0.90
            elif original_strategy == "Balanced Mode":
                final_strategy = "Fast Mode"
                downgraded = True
                reason = "Cost Guard Override: Critically low budget. Balanced downgraded to Fast."
                estimated_savings = expected_cost * 0.50
        elif remaining < 0.50 or expected_cost > 0.002: # Moderate budget warning or expensive call
            if original_strategy == "Premium Mode":
                final_strategy = "Balanced Mode"
                downgraded = True
                reason = "Cost Guard Override: Budget warning. Premium downgraded to Balanced."
                estimated_savings = expected_cost * 0.60
                
        return {
            "downgraded": downgraded,
            "original_strategy": original_strategy,
            "final_strategy": final_strategy,
            "reason": reason,
            "estimated_savings": estimated_savings
        }
