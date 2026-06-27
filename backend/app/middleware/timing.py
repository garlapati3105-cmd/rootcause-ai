from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from datetime import datetime

class TimingMiddleware(BaseHTTPMiddleware):
    """Middleware to measure processing duration and set request timing context."""
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = datetime.now().timestamp()
        request.state.start_time = start_time
        
        response: Response = await call_next(request)
        
        duration_ms = int((datetime.now().timestamp() - start_time) * 1000)
        request.state.execution_time_ms = duration_ms
        response.headers["X-Process-Time-Ms"] = str(duration_ms)
        return response
