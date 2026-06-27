import json
import logging
from typing import Dict, Any, List, Type
from pydantic import BaseModel, Field, ValidationError

logger = logging.getLogger("rootcause")

class LLMEvidenceItem(BaseModel):
    source: str
    confidence: float

class LLMRootCause(BaseModel):
    title: str
    description: str
    confidence: float

class LLMSeverity(BaseModel):
    level: str
    business_impact: str
    estimated_downtime: str

class LLMResolution(BaseModel):
    steps: List[str]
    estimated_time: str

class LLMPrevention(BaseModel):
    recommendations: List[str] = Field(default=[])
    best_practices: List[str] = Field(default=[])
    infrastructure_improvements: List[str] = Field(default=[])
    monitoring_suggestions: List[str] = Field(default=[])
    code_improvements: List[str] = Field(default=[])

class LLMAnalysisOutput(BaseModel):
    root_cause: LLMRootCause
    severity: LLMSeverity
    resolution: LLMResolution
    prevention: LLMPrevention
    evidence: List[LLMEvidenceItem]
    why_reasons: List[str] = Field(default=[])
    summary: str


class JSONValidator:
    """Service responsible for validating and parsing structured JSON from LLM responses."""

    @staticmethod
    def clean_markdown(raw_text: str) -> str:
        """Removes markdown code blocks (e.g. ```json) if present in raw text response."""
        cleaned = raw_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        elif cleaned.startswith("```"):
            cleaned = cleaned[3:]
        
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        return cleaned.strip()

    @staticmethod
    def validate_response(raw_text: str, schema_class: Type[BaseModel] = LLMAnalysisOutput) -> Dict[str, Any]:
        """
        Parses raw text as JSON and validates it against the specified Pydantic schema class.
        Raises ValueError or ValidationError on failure.
        """
        cleaned_text = JSONValidator.clean_markdown(raw_text)
        
        try:
            data = json.loads(cleaned_text)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to decode response as JSON: {cleaned_text}")
            raise ValueError(f"Malformed JSON: {str(e)}")

        # Validate against the Pydantic schema (Pydantic v2 compatible)
        validated_model = schema_class.model_validate(data)
        return validated_model.model_dump()
