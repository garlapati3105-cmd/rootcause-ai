from fastapi import APIRouter
from app.api.routes import incidents, analyze, runtime, memory, dashboard

api_router = APIRouter()

# Include sub-routes
api_router.include_router(incidents.router, prefix="/incidents", tags=["Incidents"])
api_router.include_router(analyze.router, tags=["Analyze"])
api_router.include_router(runtime.router, prefix="/runtime", tags=["Runtime"])
api_router.include_router(memory.router, prefix="/memory", tags=["Memory"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])

