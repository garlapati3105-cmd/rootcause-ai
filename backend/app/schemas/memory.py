from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class MemoryEntryOut(BaseModel):
    id: str
    incident_id: str
    similarity: float = Field(..., description="Vector similarity index percentage (e.g. 94.0)")
    previous_root_cause: str
    previous_resolution: str
    lessons_learned: str
    occurred: Optional[str] = None
    resolved_by: Optional[str] = None
    recovery_time: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class HindsightMatchOut(BaseModel):
    similarIncidentFound: bool
    incidentId: Optional[str] = None
    similarityScore: Optional[float] = None
    previousRootCause: Optional[str] = None
    previousResolution: Optional[str] = None
    lessonsLearned: Optional[str] = None
    occurred: Optional[str] = None
    resolvedBy: Optional[str] = None
    recoveryTime: Optional[str] = None
