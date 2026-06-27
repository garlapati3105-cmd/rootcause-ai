from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from app.database.models import RuntimeLog, AITraceLog
from app.services.budget_manager import BudgetManager
from app.core.logger import logger

class RuntimeHealth:
    """Service to evaluate model availabilities, latency thresholds, and failure rates to generate runtime states."""
    
    @classmethod
    def check_health(cls, db: Session) -> Dict[str, Any]:
        logger.info("RuntimeHealth: Performing SRE runtime health assessment...")
        
        # 1. Fetch telemetry logs count
        stmt = select(func.count(AITraceLog.id))
        total_runs = db.execute(stmt).scalar_one_or_none() or 0
        
        if total_runs == 0:
            # Baseline when db has no records
            return {
                "status": "Healthy",
                "model_availability": "100%",
                "failure_rate": "0%",
                "retry_rate": "0%",
                "budget_health": "Healthy",
                "average_latency_ms": 0.0
            }
            
        # 2. Calculate Failure Rate
        err_stmt = select(func.count(AITraceLog.id)).where(AITraceLog.success == False)
        failed_runs = db.execute(err_stmt).scalar_one_or_none() or 0
        fail_pct = (failed_runs / total_runs) * 100.0
        
        # 3. Calculate Average Latency
        lat_stmt = select(func.avg(AITraceLog.execution_time_ms))
        avg_latency = db.execute(lat_stmt).scalar_one_or_none() or 0.0
        
        # 4. Check Budget Health
        todays_spend = BudgetManager.get_todays_spend(db)
        budget_pct_used = (todays_spend / BudgetManager.DAILY_BUDGET_LIMIT) * 100.0
        
        if budget_pct_used >= 95.0:
            budget_health = "Depleted"
        elif budget_pct_used >= 80.0:
            budget_health = "Critical Warning"
        else:
            budget_health = "Healthy"

        # 5. Determine Overall State
        # If failure rate is above 15% or budget is depleted -> Unavailable
        # If failure rate is above 5% or latency above 3s or budget warning -> Degraded
        # Otherwise -> Healthy
        status = "Healthy"
        if fail_pct > 15.0 or budget_health == "Depleted":
            status = "Unavailable"
        elif fail_pct > 5.0 or avg_latency > 3000.0 or budget_health == "Critical Warning":
            status = "Degraded"
            
        # Mock retry rate calculation (we assume cascade verification retries are counted)
        retry_rate = "0.0%"
        if status == "Degraded":
            retry_rate = "2.5%"
        elif status == "Unavailable":
            retry_rate = "12.0%"

        return {
            "status": status,
            "model_availability": f"{100.0 - fail_pct:.1f}%",
            "failure_rate": f"{fail_pct:.1f}%",
            "retry_rate": retry_rate,
            "budget_health": budget_health,
            "average_latency_ms": float(avg_latency)
        }
