import uuid
import datetime
from sqlalchemy.orm import Session
from app.database.models import AITraceLog
from app.repositories.ai_trace_repository import AITraceRepository
from app.core.logger import logger

class AITraceService:
    """Service layer coordinating telemetry logging of LLM requests."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = AITraceRepository(db)

    def log_trace(
        self,
        request_id: str,
        provider: str,
        model: str,
        prompt_version: str,
        prompt_tokens: int,
        completion_tokens: int,
        total_tokens: int,
        execution_time_ms: int,
        estimated_cost: float,
        success: bool,
        error_message: str = None,
        incident_id: str = None
    ) -> AITraceLog:
        """
        Creates and stores an AITraceLog entry in the database.
        """
        try:
            trace_id = f"TRC-{uuid.uuid4().hex[:8].upper()}"
            cost_str = f"${estimated_cost:.6f}" if isinstance(estimated_cost, (float, int)) else str(estimated_cost)
            trace_log = AITraceLog(
                id=trace_id,
                request_id=request_id,
                incident_id=incident_id,
                provider=provider,
                model=model,
                prompt_version=prompt_version,
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
                total_tokens=total_tokens,
                execution_time_ms=execution_time_ms,
                estimated_cost=cost_str,
                success=success,
                error_message=error_message,
                created_at=datetime.datetime.now(timezone.utc)
            )
            created = self.repo.create(trace_log)
            logger.info(f"AI trace logged successfully: {trace_id} for request {request_id} (Success: {success})")
            return created
        except Exception as e:
            logger.exception(f"Failed to save AI trace log: {str(e)}")
            # Do NOT crash the application if trace logging fails
            return None
        
    def get_traces_by_request(self, request_id: str) -> list[AITraceLog]:
        return self.repo.get_by_request_id(request_id)
