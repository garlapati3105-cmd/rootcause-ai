from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.database.session import get_db
from app.services.incident_service import IncidentService
from app.schemas.incident import IncidentOut, IncidentCreate
from app.schemas.response import APIResponse
from app.core.config import settings

router = APIRouter()

@router.get("", response_model=APIResponse[List[IncidentOut]], description="Fetch all logged incidents")
def list_incidents(request: Request, db: Session = Depends(get_db)):
    service = IncidentService(db)
    incidents = service.get_all_incidents()
    
    # Calculate execution time
    start_time = getattr(request.state, "start_time", datetime.now().timestamp())
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=[IncidentOut.model_validate(inc) for inc in incidents],
        message="Incidents retrieved successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )

@router.get("/{incident_id}", response_model=APIResponse[IncidentOut], description="Fetch single incident details by ID")
def get_incident(incident_id: str, request: Request, db: Session = Depends(get_db)):
    service = IncidentService(db)
    incident = service.get_incident_by_id(incident_id)
    
    start_time = getattr(request.state, "start_time", datetime.now().timestamp())
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=IncidentOut.model_validate(incident),
        message=f"Incident details for '{incident_id}' retrieved successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )

@router.post("", response_model=APIResponse[IncidentOut], description="Create and log a new incident")
def create_incident(schema: IncidentCreate, request: Request, db: Session = Depends(get_db)):
    service = IncidentService(db)
    new_inc = service.create_incident(schema)
    
    start_time = getattr(request.state, "start_time", datetime.now().timestamp())
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=IncidentOut.model_validate(new_inc),
        message="Incident created and logged successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )

@router.delete("/{incident_id}", response_model=APIResponse[bool], description="Remove incident logs by ID")
def delete_incident(incident_id: str, request: Request, db: Session = Depends(get_db)):
    service = IncidentService(db)
    success = service.delete_incident(incident_id)
    
    start_time = getattr(request.state, "start_time", datetime.now().timestamp())
    execution_time_ms = int((datetime.now().timestamp() - start_time) * 1000)
    request_id = getattr(request.state, "request_id", "unknown")
    
    return APIResponse.make_success(
        data=success,
        message=f"Incident '{incident_id}' deleted successfully",
        request_id=request_id,
        execution_time_ms=execution_time_ms,
        api_version=settings.API_VERSION
    )
