from fastapi import APIRouter, Depends, Request, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database.session import get_db
from app.services.analysis_service import AnalysisService
from app.schemas.analyze import IncidentForm, AnalysisResultOut, SaveResolutionRequest
from app.schemas.response import APIResponse
from app.core.config import settings

router = APIRouter()

@router.post("/analyze", response_model=APIResponse[AnalysisResultOut], description="Trigger diagnostic analysis on incident logs")
def analyze_incident(schema: IncidentForm, request: Request, db: Session = Depends(get_db)):
    from app.services.runtime_orchestrator import RuntimeOrchestrator
    request_id = getattr(request.state, "request_id", "unknown")
    orchestrator = RuntimeOrchestrator(db)
    result = orchestrator.analyze(schema, request_id)
    
    start_time = getattr(request.state, "start_time", datetime.now(timezone.utc).timestamp())
    execution_time_ms = int((datetime.now(timezone.utc).timestamp() - start_time) * 1000)
    
    return APIResponse.make_success(
        data=result,
        message="Incident logs analyzed successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )

@router.post("/save", response_model=APIResponse[bool], description="Commit resolution notes to Hindsight memory vectors")
def save_resolution(
    schema: SaveResolutionRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    service = AnalysisService(db)
    success = service.save_resolution(schema, background_tasks)
    
    start_time = getattr(request.state, "start_time", datetime.now(timezone.utc).timestamp())
    execution_time_ms = int((datetime.now(timezone.utc).timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=success,
        message="Resolution committed and indexing scheduled",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )
