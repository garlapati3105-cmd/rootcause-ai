from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime

class IncidentBase(BaseModel):
    title: str = Field(..., description="The title of the incident")
    service_name: str = Field(..., description="The name of the service experiencing the anomaly")
    environment: str = Field(..., description="Environment target (e.g. Production, Staging)")
    severity: str = Field(..., description="Severity tier (e.g. critical, high, medium, low)")
    raw_log: str = Field(..., description="Syslog traces, stack traces, or exception context")

class IncidentCreate(IncidentBase):
    pass

class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    service_name: Optional[str] = None
    environment: Optional[str] = None
    severity: Optional[str] = None
    raw_log: Optional[str] = None
    status: Optional[str] = None

class IncidentOut(IncidentBase):
    id: str = Field(..., description="Unique Incident identifier (e.g. INC-3942)")
    status: str = Field(..., description="Execution status: open, investigating, resolved")
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
