from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database.session import get_db
from app.services.runtime_service import RuntimeService
from app.schemas.runtime import RuntimeOverviewMetrics
from app.schemas.response import APIResponse
from app.core.config import settings

router = APIRouter()

@router.get("", response_model=APIResponse[RuntimeOverviewMetrics], description="Fetch global telemetry and runtime routing metrics")
def get_runtime_metrics(request: Request, db: Session = Depends(get_db)):
    service = RuntimeService(db)
    metrics = service.get_overview_metrics()
    
    start_time = getattr(request.state, "start_time", datetime.now(timezone.utc).timestamp())
    execution_time_ms = int((datetime.now(timezone.utc).timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=metrics,
        message="Runtime overview metrics retrieved successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )
