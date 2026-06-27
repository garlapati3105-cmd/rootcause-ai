from fastapi import APIRouter
from app.core.config import settings

router = APIRouter()

@router.get("/health", description="Simple service health check endpoint")
def health_check() -> dict:
    """Returns the basic service health status parameters."""
    return {
        "status": "healthy",
        "version": settings.API_VERSION
    }
