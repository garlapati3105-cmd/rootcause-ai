from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from app.core.logger import logger

class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware to write request and response lifecycle telemetry to the logger."""
    async def dispatch(self, request: Request, call_next) -> Response:
        request_id = getattr(request.state, "request_id", "unknown")
        method = request.method
        path = request.url.path
        
        logger.info(f"[{request_id}] START: {method} {path}")
        
        response: Response = await call_next(request)
        
        status_code = response.status_code
        execution_time_ms = getattr(request.state, "execution_time_ms", 0)
        
        logger.info(
            f"[{request_id}] END: {method} {path} - Status {status_code} - "
            f"Took {execution_time_ms}ms"
        )
        return response
