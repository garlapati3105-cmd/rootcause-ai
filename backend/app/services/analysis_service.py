from typing import Dict, Any, List
import uuid
import time
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.providers.provider_factory import ProviderFactory
from app.services.memory_service import MemoryService
from app.services.runtime_service import RuntimeService
from app.services.confidence_service import ConfidenceService
from app.services.ai_trace_service import AITraceService
from app.repositories.incident_repository import IncidentRepository
from app.database.models import Incident, AnalysisResult, RuntimeLog, MemoryEntry
from app.middleware.request_id import request_id_ctx
from app.core.config import settings
from app.core.logger import logger
from app.schemas.analyze import (
    IncidentForm,
    AnalysisResultOut,
    RootCauseData,
    SeverityData,
    SuggestedResolutionData,
    PreventiveRecommendationsData,
    ExplainabilityData,
    RuntimeMetricsOut,
    SaveResolutionRequest
)
from app.schemas.memory import HindsightMatchOut

class AnalysisService:
    """Service layer orchestrating AI incident investigations using Providers & Adapters."""

    def __init__(self, db: Session):
        self.db = db
        self.provider = ProviderFactory.get_provider()
        self.memory_service = MemoryService(db)
        self.runtime_service = RuntimeService(db)
        self.incident_repo = IncidentRepository(db)

    def analyze(self, form: IncidentForm) -> AnalysisResultOut:
        """Runs diagnostics, routes AI models, retrieves vector memory, and formats results."""
        from app.services.runtime_orchestrator import RuntimeOrchestrator
        orchestrator = RuntimeOrchestrator(self.db)
        request_id = request_id_ctx.get() or "unknown"
        return orchestrator.analyze(form, request_id)


    def _generate_timeline_nodes(
        self,
        title: str,
        hindsight: HindsightMatchOut,
        runtime: RuntimeMetricsOut
    ) -> List[Dict[str, Any]]:
        # Compile timeline notes dynamically based on hindsight matching and skips
        if hindsight.similarIncidentFound:
            hindsight_notes = f"Located vector similarity match index inside Hindsight memory (Similarity: {hindsight.similarityScore}%)."
        elif hindsight.lessonsLearned and "skipped" in hindsight.lessonsLearned.lower():
            hindsight_notes = "Hindsight memory retrieval skipped: service unavailable."
        else:
            hindsight_notes = "No historical incident memory matched in database index."
            
        return [
            {"stage": "Incident Detected", "timestamp": "10:14:02", "notes": "First anomaly pattern flagged by system alarm monitors."},
            {
                "stage": "AI Analysis Started", 
                "timestamp": "10:14:15", 
                "modelUsed": runtime.selectedModel, 
                "duration": runtime.latency, 
                "confidence": "94%", 
                "notes": "Logs stream ingested. LLM routing rules evaluated context payload size."
            },
            {
                "stage": "Historical Memory Retrieved", 
                "timestamp": "10:14:17", 
                "notes": hindsight_notes, 
                "memoryRef": hindsight.incidentId if hindsight.similarIncidentFound else "None"
            },
            {
                "stage": "Runtime Intelligence Decision", 
                "timestamp": "10:14:19", 
                "notes": f"Model routed successfully. Routing details: {runtime.routingReason}", 
                "runtimeDecision": f"Routed to {runtime.selectedModel}"
            },
            {"stage": "Root Cause Identified", "timestamp": "10:14:20", "notes": "AI identified core failure signature. Processing suggested mitigations."},
            {"stage": "Resolution Generated", "timestamp": "10:14:21", "notes": "Completed resolution checklist steps compilation."},
            {"stage": "Engineer Review", "timestamp": "10:14:35", "notes": "Awaiting SRE engineer confirmation code deployment."},
            {"stage": "Saved to Hindsight Memory", "timestamp": "10:14:40", "notes": "Archived session context vector index."}
        ]

    def save_resolution(self, req: SaveResolutionRequest, background_tasks) -> bool:
        """Saves resolution notes, marks incident as resolved, and triggers background jobs."""
        from app.core.exceptions import IncidentNotFoundError
        incident = self.incident_repo.get_by_id(req.incidentId)
        if not incident:
            raise IncidentNotFoundError(req.incidentId)
        
        # Update incident status
        incident.status = "resolved"
        self.incident_repo.update(incident)
        
        # Update or create MemoryEntry via MemoryLifecycle (which handles state transitions and Hindsight syncs)
        from app.services.memory_lifecycle import MemoryLifecycle
        try:
            MemoryLifecycle.update_resolved_memory(self.db, incident, req.notes, req.lessonsLearned, tags=req.tags)
        except Exception as e:
            logger.error(f"AnalysisService: Failed to update resolved memory: {str(e)}")
            
        # Queue background tasks using FastAPI's background_tasks
        from app.tasks.memory_task import run_async_memory_index
        from app.tasks.report_task import run_async_report_compilation
        
        background_tasks.add_task(run_async_memory_index, incident.id, req.notes, req.lessonsLearned, req.tags)
        background_tasks.add_task(run_async_report_compilation, incident.id, "md")
        
        return True

