from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from app.database.models import RuntimeLog, AITraceLog
from app.services.runtime_health import RuntimeHealth
from app.core.logger import logger

class RuntimeAnalytics:
    """Service to generate detailed analytical metric charts and distributions for SRE dashboards."""
    
    @classmethod
    def get_analytics(cls, db: Session) -> Dict[str, Any]:
        logger.info("RuntimeAnalytics: Generating aggregated execution metrics...")
        
        # 1. Total runs count
        total_stmt = select(func.count(RuntimeLog.id))
        total_runs = db.execute(total_stmt).scalar_one_or_none() or 0
        
        # Get health assessment
        health = RuntimeHealth.check_health(db)
        
        if total_runs == 0:
            return {
                "total_runs": 0,
                "average_latency_ms": 0.0,
                "average_cost": 0.0,
                "total_tokens": 0,
                "success_rate": "100%",
                "failure_rate": "0%",
                "retry_rate": "0%",
                "budget_savings": 0.0,
                "fallback_count": 0,
                "average_complexity": 0.0,
                "model_distribution": {},
                "complexity_distribution": {},
                "strategy_distribution": {},
                "policy_distribution": {},
                "health_status": health["status"]
            }

        # 2. Average Latency
        latencies = db.execute(select(RuntimeLog.latency)).scalars().all()
        total_lat = 0.0
        parsed_lat_count = 0
        for lat in latencies:
            if not lat:
                continue
            cleaned = str(lat).replace("ms", "").strip()
            try:
                total_lat += float(cleaned)
                parsed_lat_count += 1
            except ValueError:
                pass
        avg_latency = total_lat / parsed_lat_count if parsed_lat_count > 0 else 0.0

        # 3. Average Cost
        costs = db.execute(select(RuntimeLog.estimated_cost)).scalars().all()
        total_cost = 0.0
        parsed_cost_count = 0
        for cost in costs:
            if not cost:
                continue
            cleaned = str(cost).replace("$", "").strip()
            try:
                total_cost += float(cleaned)
                parsed_cost_count += 1
            except ValueError:
                pass
        avg_cost = total_cost / parsed_cost_count if parsed_cost_count > 0 else 0.0

        # 4. Total Tokens
        tokens_list = db.execute(select(RuntimeLog.tokens)).scalars().all()
        total_tokens = 0
        for tok in tokens_list:
            if not tok:
                continue
            try:
                total_tokens += int(tok)
            except ValueError:
                pass

        # 5. Extract serialized parameters from routing_reason
        # Format in database: Strategy: ... | Complexity: ... (Score: ...) | Fallback: ... | Reason: ...
        reasons = db.execute(select(RuntimeLog.routing_reason)).scalars().all()
        
        complexity_counts = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
        strategy_counts = {"Fast Mode": 0, "Balanced Mode": 0, "Premium Mode": 0}
        policy_counts = {}
        
        total_complexity_score = 0.0
        complexity_scores_count = 0
        fallback_count = 0
        budget_savings = 0.0

        for r in reasons:
            r_str = str(r)
            
            # Detect Complexity level
            if "Complexity: Low" in r_str:
                complexity_counts["Low"] += 1
            elif "Complexity: Medium" in r_str:
                complexity_counts["Medium"] += 1
            elif "Complexity: High" in r_str:
                complexity_counts["High"] += 1
            elif "Complexity: Critical" in r_str:
                complexity_counts["Critical"] += 1
            else:
                complexity_counts["Medium"] += 1

            # Parse score e.g. "(Score: 45.2)"
            if "Score:" in r_str:
                try:
                    score_part = r_str.split("Score:")[1].split(")")[0].strip()
                    total_complexity_score += float(score_part)
                    complexity_scores_count += 1
                except (IndexError, ValueError):
                    pass

            # Detect Strategy
            if "Strategy: Fast Mode" in r_str:
                strategy_counts["Fast Mode"] += 1
            elif "Strategy: Balanced Mode" in r_str:
                strategy_counts["Balanced Mode"] += 1
            elif "Strategy: Premium Mode" in r_str:
                strategy_counts["Premium Mode"] += 1
            else:
                strategy_counts["Balanced Mode"] += 1

            # Detect Policy e.g. "Applied Policy: ..." or "Policy: ..."
            # Standard: Policy: ...
            if "Policy: " in r_str:
                try:
                    policy_name = r_str.split("Policy:")[1].split("|")[0].strip()
                    policy_counts[policy_name] = policy_counts.get(policy_name, 0) + 1
                except IndexError:
                    pass

            # Detect Fallback
            if "Fallback: Yes" in r_str:
                fallback_count += 1
                
            # Estimated savings sum (Cost Guard Action logs can list savings)
            if "Estimated Savings: " in r_str:
                try:
                    save_part = r_str.split("Estimated Savings: ")[1].split("|")[0].strip()
                    budget_savings += float(save_part)
                except (IndexError, ValueError):
                    pass

        avg_complexity = total_complexity_score / complexity_scores_count if complexity_scores_count > 0 else 55.0

        # Model distributions
        models = db.execute(select(RuntimeLog.selected_model)).scalars().all()
        model_dist = {}
        for m in models:
            model_dist[m] = model_dist.get(m, 0) + 1

        # Format percentages
        model_dist_pct = {k: f"{round((v/total_runs)*100, 1)}%" for k, v in model_dist.items()}
        complexity_dist_pct = {k: f"{round((v/total_runs)*100, 1)}%" for k, v in complexity_counts.items() if v > 0}
        strategy_dist_pct = {k: f"{round((v/total_runs)*100, 1)}%" for k, v in strategy_counts.items() if v > 0}
        policy_dist_pct = {k: f"{round((v/total_runs)*100, 1)}%" for k, v in policy_counts.items()}

        return {
            "total_runs": total_runs,
            "average_latency_ms": avg_latency,
            "average_cost": avg_cost,
            "total_tokens": total_tokens,
            "success_rate": health["model_availability"],
            "failure_rate": health["failure_rate"],
            "retry_rate": health["retry_rate"],
            "budget_savings": budget_savings,
            "fallback_count": fallback_count,
            "average_complexity": round(avg_complexity, 1),
            "model_distribution": model_dist_pct,
            "complexity_distribution": complexity_dist_pct,
            "strategy_distribution": strategy_dist_pct,
            "policy_distribution": policy_dist_pct,
            "health_status": health["status"]
        }
