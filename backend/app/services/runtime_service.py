from sqlalchemy.orm import Session
from app.adapters.cascadeflow_adapter import CascadeflowAdapter
from app.core.config import settings
from app.schemas.runtime import RuntimeMetricsOut, RuntimeOverviewMetrics, ModelUsageDataOut

class RuntimeService:
    """Service layer coordinating cascadeflow SDK adapters and telemetry outputs."""

    def __init__(self, db: Session):
        self.db = db
        # Instantiates the adapter using API Key configuration setting
        self.adapter = CascadeflowAdapter(api_key=settings.CASCADEFLOW_API_KEY)

    def get_routing_decision(self, incident_title: str, logs_len: int) -> RuntimeMetricsOut:
        """Invokes the cascadeflow adapter to resolve the model selection details."""
        decision = self.adapter.get_route_decision(incident_title, logs_len)
        return RuntimeMetricsOut(
            selectedModel=decision["selected_model"],
            routingReason=decision["routing_reason"],
            latency=decision["latency"],
            estimatedCost=decision["estimated_cost"],
            tokensUsed=decision["tokens"],
            executionTime=decision["execution_time"],
            budgetStatus=decision["budget_status"]
        )

    def get_overview_metrics(self) -> RuntimeOverviewMetrics:
        """Retrieves global telemetry values dynamically from the database."""
        from app.services.runtime_analytics import RuntimeAnalytics
        analytics = RuntimeAnalytics.get_analytics(self.db)
        
        if analytics["total_runs"] == 0:
            # Baseline mock values for initial clean state
            model_usage = [
                ModelUsageDataOut(modelName="llama-3.3-70b-versatile", requests=120, percentage=60, cost=0.0708),
                ModelUsageDataOut(modelName="llama-3.1-8b-instant", requests=80, percentage=40, cost=0.0004)
            ]
            return RuntimeOverviewMetrics(
                averageLatency=450.0,
                estimatedCost=0.0712,
                requestsProcessed=200,
                modelUsage=model_usage
            )
            
        # Map dynamic model distributions
        model_usage = []
        for model_name, pct_str in analytics["model_distribution"].items():
            pct = int(float(pct_str.replace("%", "")))
            from app.database.models import RuntimeLog
            from sqlalchemy import select, func
            
            # Count requests
            reqs = self.db.execute(
                select(func.count(RuntimeLog.id)).where(RuntimeLog.selected_model == model_name)
            ).scalar_one_or_none() or 0
            
            # Sum costs
            costs = self.db.execute(
                select(RuntimeLog.estimated_cost).where(RuntimeLog.selected_model == model_name)
            ).scalars().all()
            tot_cost = 0.0
            for cost_val in costs:
                if cost_val:
                    cleaned = str(cost_val).replace("$", "").strip()
                    try:
                        tot_cost += float(cleaned)
                    except ValueError:
                        pass
            
            model_usage.append(
                ModelUsageDataOut(
                    modelName=model_name,
                    requests=reqs,
                    percentage=pct,
                    cost=round(tot_cost, 6)
                )
            )
            
        # Sum total estimated costs
        total_estimated_cost = sum(m.cost for m in model_usage)
        
        return RuntimeOverviewMetrics(
            averageLatency=analytics["average_latency_ms"],
            estimatedCost=round(total_estimated_cost, 6),
            requestsProcessed=analytics["total_runs"],
            modelUsage=model_usage
        )


    def save_runtime_log(
        self,
        incident_id: str,
        selected_model: str,
        routing_reason: str,
        latency: str,
        estimated_cost: str,
        tokens: str,
        execution_time: str,
        budget_status: str
    ):
        """Saves a new runtime log or updates an existing one linked to an incident."""
        from app.repositories.runtime_repository import RuntimeRepository
        from app.database.models import RuntimeLog
        import uuid

        repo = RuntimeRepository(self.db)
        
        # Check if runtime log already exists for this incident
        existing = repo.get_by_incident_id(incident_id)
        if existing:
            existing.selected_model = selected_model
            existing.routing_reason = routing_reason
            existing.latency = latency
            existing.estimated_cost = estimated_cost
            existing.tokens = tokens
            existing.execution_time = execution_time
            existing.budget_status = budget_status
            self.db.commit()
            return existing

        runtime_log = RuntimeLog(
            id=f"RTL-{uuid.uuid4().hex[:8].upper()}",
            incident_id=incident_id,
            selected_model=selected_model,
            routing_reason=routing_reason,
            latency=latency,
            estimated_cost=estimated_cost,
            tokens=tokens,
            execution_time=execution_time,
            budget_status=budget_status
        )
        return repo.create(runtime_log)

