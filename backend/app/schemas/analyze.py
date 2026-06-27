from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from app.schemas.memory import HindsightMatchOut
from app.schemas.runtime import RuntimeMetricsOut

class IncidentForm(BaseModel):
    title: str = Field(..., description="The title of the incident")
    service_name: str = Field(..., description="Service experiencing the failure")
    environment: str = Field(..., description="Target environment (Production, Staging, etc.)")
    severity: str = Field(..., description="Severity level")
    selected_tags: List[str] = Field(default=[], description="Multi-selected tags associated with the incident")
    logs: str = Field(..., description="Raw syslog dumps or text traces to analyze")

class RootCauseData(BaseModel):
    primaryCause: str
    explanation: str
    confidence: float

class SeverityData(BaseModel):
    level: str
    businessImpact: str
    affectedServices: List[str]
    estimatedDowntime: str

class SuggestedResolutionData(BaseModel):
    steps: List[str]
    estimatedResolutionTime: str

class PreventiveRecommendationsData(BaseModel):
    bestPractices: List[str]
    infrastructureImprovements: List[str]
    monitoringSuggestions: List[str]
    codeImprovements: List[str]

class EvidenceItem(BaseModel):
    source: str
    score: int

class ExplainabilityData(BaseModel):
    whyReasons: List[str]
    evidence: List[EvidenceItem]

class InteractiveTimelineNodeOut(BaseModel):
    stage: str
    timestamp: str
    modelUsed: Optional[str] = None
    duration: Optional[str] = None
    confidence: Optional[str] = None
    notes: str
    memoryRef: Optional[str] = None
    runtimeDecision: Optional[str] = None

class AnalysisResultOut(BaseModel):
    rootCause: RootCauseData
    severity: SeverityData
    suggestedResolution: SuggestedResolutionData
    preventiveRecommendations: PreventiveRecommendationsData
    explainability: ExplainabilityData
    interactiveTimeline: List[InteractiveTimelineNodeOut]
    hindsight: HindsightMatchOut
    runtime: RuntimeMetricsOut

class SaveResolutionRequest(BaseModel):
    incidentId: str = Field(..., description="ID of the incident to append logs/notes to")
    notes: str = Field(..., description="Resolution steps notes written by SRE team")
    lessonsLearned: str = Field(..., description="Lessons learned from the incident")
    tags: str = Field(..., description="Comma separated tags to index memory vectors with")
