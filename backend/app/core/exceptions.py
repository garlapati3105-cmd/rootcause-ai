from fastapi import Request
from fastapi.responses import JSONResponse
from app.core.logger import logger
from app.core.config import settings
from datetime import datetime, timezone

class RootCauseException(Exception):
    """Base exception class for all custom application errors."""
    def __init__(self, message: str, error_code: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.error_code = error_code
        self.status_code = status_code

class IncidentNotFoundError(RootCauseException):
    def __init__(self, incident_id: str):
        super().__init__(
            message=f"Incident with ID '{incident_id}' was not found in the databases.",
            error_code="INCIDENT_NOT_FOUND",
            status_code=404
        )

class AnalysisNotFoundError(RootCauseException):
    def __init__(self, incident_id: str):
        super().__init__(
            message=f"No AI analysis diagnostics reports found for Incident '{incident_id}'.",
            error_code="ANALYSIS_NOT_FOUND",
            status_code=404
        )

class ProviderError(RootCauseException):
    def __init__(self, message: str):
        super().__init__(
            message=f"AI Provider error: {message}",
            error_code="AI_PROVIDER_ERROR",
            status_code=502
        )

class AdapterError(RootCauseException):
    def __init__(self, service_name: str, message: str):
        super().__init__(
            message=f"Adapter connection to '{service_name}' failed: {message}",
            error_code="SERVICE_ADAPTER_ERROR",
            status_code=502
        )

class DatabaseError(RootCauseException):
    def __init__(self, message: str):
        super().__init__(
            message=f"Database operation failed: {message}",
            error_code="DATABASE_ERROR",
            status_code=500
        )

async def rootcause_exception_handler(request: Request, exc: RootCauseException) -> JSONResponse:
    """Exception handler for custom app exceptions."""
    logger.error(f"RootCauseException [{exc.error_code}] on {request.method} {request.url.path}: {exc.message}")
    
    # Safely retrieve request timing and request_id from state
    request_id = getattr(request.state, "request_id", "unknown")
    start_time = getattr(request.state, "start_time", None)
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000) if start_time else 0

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.message,
            "data": None,
            "error": {
                "error_code": exc.error_code,
                "message": exc.message
            },
            "metadata": {
                "request_id": request_id,
                "execution_time_ms": execution_time_ms,
                "timestamp": datetime.now(timezone.utc).isoformat() + "Z",
                "api_version": settings.API_VERSION
            }
        }
    )

async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Fallback handler for unhandled exceptions."""
    logger.exception(f"Unhandled Exception on {request.method} {request.url.path}: {str(exc)}")
    
    request_id = getattr(request.state, "request_id", "unknown")
    start_time = getattr(request.state, "start_time", None)
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000) if start_time else 0

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "An unexpected server error occurred.",
            "data": None,
            "error": {
                "error_code": "INTERNAL_SERVER_ERROR",
                "message": "Internal Server Error"
            },
            "metadata": {
                "request_id": request_id,
                "execution_time_ms": execution_time_ms,
                "timestamp": datetime.now().isoformat() + "Z",
                "api_version": settings.API_VERSION
            }
        }
    )
