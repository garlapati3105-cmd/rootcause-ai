import time
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi.responses import JSONResponse
from app.core.logger import logger

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 10, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = {}

    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/api/analyze" and request.method == "POST":
            client_ip = request.client.host if request.client else "unknown"
            current_time = time.time()
            
            # Clean up old requests
            if client_ip in self.requests:
                self.requests[client_ip] = [
                    t for t in self.requests[client_ip]
                    if current_time - t < self.window_seconds
                ]
            else:
                self.requests[client_ip] = []

            # Check rate limit
            if len(self.requests[client_ip]) >= self.max_requests:
                logger.warning(f"Rate limit exceeded for IP {client_ip} on /api/analyze")
                return JSONResponse(
                    status_code=429,
                    content={
                        "success": False,
                        "message": "Too many requests. Please try again later.",
                    }
                )
            
            self.requests[client_ip].append(current_time)

        response = await call_next(request)
        return response
