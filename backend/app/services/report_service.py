import json
from typing import Dict, Any
from app.database.models import Incident

class ReportService:
    """Service layer compiling diagnostic summaries and exporting them in multiple formats."""

    @staticmethod
    def generate_report(incident: Incident, format_type: str) -> str:
        """Converts an Incident entity and its related metrics into the requested format."""
        fmt = format_type.lower()
        
        # Load related analysis data safely
        analysis = incident.analysis
        root_cause_desc = analysis.root_cause["primary_cause"] if analysis else "No root cause identified."
        explanation = analysis.root_cause["explanation"] if analysis else "No explanation generated."
        resolution_steps = analysis.resolution["steps"] if analysis else []
        
        if fmt == "md":
            steps_str = "\n".join([f"{i+1}. {step}" for i, step in enumerate(resolution_steps)])
            return f"""# RootCause AI Incident Diagnosis Report
**Incident ID:** {incident.id}
**Incident Title:** {incident.title}
**Service:** {incident.service_name} | **Environment:** {incident.environment}
**Severity:** {incident.severity.upper()}

## 1. Primary Root Cause
{root_cause_desc}

### Explanation
{explanation}

## 2. Suggested Resolutions
{steps_str}
"""
            
        elif fmt == "json":
            payload = {
                "incident": {
                    "id": incident.id,
                    "title": incident.title,
                    "service": incident.service_name,
                    "environment": incident.environment,
                    "severity": incident.severity
                },
                "diagnosis": {
                    "primary_cause": root_cause_desc,
                    "explanation": explanation,
                    "steps": resolution_steps
                }
            }
            return json.dumps(payload, indent=2)
            
        # Fallback to plain txt format
        steps_txt = "\n".join([f"[{i+1}] {step}" for i, step in enumerate(resolution_steps)])
        return f"""INCIDENT DIAGNOSTICS DUMP
=========================
Incident ID: {incident.id}
Title: {incident.title}
Service: {incident.service_name}
Severity: {incident.severity}

DIAGNOSIS EXPLANATION:
{explanation}

SUGGESTED RESOLUTION STEPS:
{steps_txt}
"""
