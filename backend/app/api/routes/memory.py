from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List

from app.database.session import get_db
from app.services.memory_service import MemoryService
from app.schemas.memory import MemoryEntryOut
from app.schemas.response import APIResponse
from app.core.config import settings

router = APIRouter()

@router.get("", response_model=APIResponse[List[MemoryEntryOut]], description="Retrieve historical hindsight vector memory records")
def get_memory_entries(request: Request, db: Session = Depends(get_db)):
    service = MemoryService(db)
    entries = service.get_all_memory_entries()
    
    start_time = getattr(request.state, "start_time", datetime.now(timezone.utc).timestamp())
    execution_time_ms = int((datetime.now(timezone.utc).timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=[MemoryEntryOut.model_validate(entry) for entry in entries],
        message="Hindsight memory entries retrieved successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )
