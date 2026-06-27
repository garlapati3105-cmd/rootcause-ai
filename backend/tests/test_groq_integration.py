import pytest
import json
from unittest.mock import MagicMock, patch
from pydantic import BaseModel, ValidationError

import groq
from app.core.exceptions import AdapterError, ProviderError
from app.adapters.groq_adapter import GroqAdapter
from app.providers.groq_provider import GroqProvider
from app.services.context_builder import ContextBuilder
from app.services.json_validator import JSONValidator, LLMAnalysisOutput
from app.services.confidence_service import ConfidenceService
from app.core.config import settings

# ----------------------------------------------------
# 1. Context Builder Tests
# ----------------------------------------------------

def test_context_builder_basic():
    title = "Test Incident"
    service = "test-service"
    environment = "Staging"
    severity = "high"
    tags = ["test"]
    raw_logs = "Line 1\nLine 1\nLine 2\nERROR: Something failed\nLine 2"

    context = ContextBuilder.build_context(title, service, environment, severity, tags, raw_logs)
    
    assert context["title"] == title
    assert context["service"] == service
    assert "Line 1\nLine 2" in context["logs"]
    assert "ERROR: Something failed" in context["logs"]
    assert "test-service" in context["service"]

def test_context_builder_large_logs_truncation():
    raw_logs = "\n".join([f"Log line details index {i}" for i in range(100)])
    context = ContextBuilder.build_context("Title", "Service", "Prod", "critical", [], raw_logs, max_log_lines=10)
    
    lines = context["logs"].splitlines()
    assert len(lines) <= 11  # 10 lines + optional truncation message
    assert "truncated" in context["logs"] or len(lines) < 100

def test_context_builder_empty_logs():
    context = ContextBuilder.build_context("Title", "Service", "Prod", "critical", [], "")
    assert context["logs"] == "[No logs provided]"

def test_context_builder_keyword_detection():
    context = ContextBuilder.build_context("Title", "Service", "Prod", "critical", [], "Failed to acquire pg-pool connection")
    assert "Database Connection Pool" in context["detected_keywords"]

# ----------------------------------------------------
# 2. Confidence Calibration Tests
# ----------------------------------------------------

def test_confidence_calibration():
    # Stacktrace + keywords + hindsight matched -> high confidence
    score = ConfidenceService.calibrate_confidence(
        raw_confidence=80.0,
        logs="Exception at src/index.ts:24: Failed to acquire postgres client from pg-pool.",
        service_name="billing-service",
        hindsight_matched=True,
        keywords=["Database Connection Pool"]
    )
    assert score >= 90.0
    assert score <= 99.0

    # Very short log penalty
    score_short = ConfidenceService.calibrate_confidence(
        raw_confidence=80.0,
        logs="Short log",
        service_name="unknown",
        hindsight_matched=False,
        keywords=[]
    )
    assert score_short < 70.0

# ----------------------------------------------------
# 3. JSON Validation Tests
# ----------------------------------------------------

def test_json_validator_clean_markdown():
    text_md = "```json\n{\"test\": 123}\n```"
    cleaned = JSONValidator.clean_markdown(text_md)
    assert cleaned == "{\"test\": 123}"

class DummySchema(BaseModel):
    name: str
    value: int

def test_json_validator_success():
    raw = "{\"name\": \"test\", \"value\": 42}"
    res = JSONValidator.validate_response(raw, DummySchema)
    assert res["name"] == "test"
    assert res["value"] == 42

def test_json_validator_malformed():
    raw = "{\"name\": \"test\", \"value\": "
    with pytest.raises(ValueError, match="Malformed JSON"):
        JSONValidator.validate_response(raw, DummySchema)

def test_json_validator_missing_fields():
    raw = "{\"name\": \"test\"}"
    with pytest.raises(ValidationError):
        JSONValidator.validate_response(raw, DummySchema)

# ----------------------------------------------------
# 4. Groq Adapter Tests
# ----------------------------------------------------

@patch("app.adapters.groq_adapter.Groq")
def test_groq_adapter_success(mock_groq):
    mock_client = MagicMock()
    mock_groq.return_value = mock_client
    
    mock_completion = MagicMock()
    mock_completion.choices = [MagicMock()]
    mock_completion.choices[0].message.content = "{\"key\": \"val\"}"
    mock_completion.usage = MagicMock(prompt_tokens=100, completion_tokens=50, total_tokens=150)
    
    mock_client.chat.completions.create.return_value = mock_completion
    
    adapter = GroqAdapter(api_key="valid-key")
    res = adapter.generate_completion(prompt="hello")
    
    assert res["text"] == "{\"key\": \"val\"}"
    assert res["prompt_tokens"] == 100
    assert res["total_tokens"] == 150
    assert res["execution_time_ms"] >= 0


@patch("app.adapters.groq_adapter.Groq")
def test_groq_adapter_auth_error(mock_groq):
    mock_client = MagicMock()
    mock_groq.return_value = mock_client
    
    # Simulate AuthenticationError
    mock_client.chat.completions.create.side_effect = groq.AuthenticationError(
        message="Invalid API Key",
        response=MagicMock(status_code=401),
        body=None
    )
    
    adapter = GroqAdapter(api_key="invalid-key")
    with pytest.raises(AdapterError, match="Authentication failed"):
        adapter.generate_completion(prompt="hello")

@patch("app.adapters.groq_adapter.Groq")
def test_groq_adapter_rate_limit_and_retries(mock_groq):
    mock_client = MagicMock()
    mock_groq.return_value = mock_client
    
    # First call: RateLimitError
    # Second call: Success
    mock_completion = MagicMock()
    mock_completion.choices = [MagicMock()]
    mock_completion.choices[0].message.content = "SUCCESS"
    
    mock_client.chat.completions.create.side_effect = [
        groq.RateLimitError(
            message="Rate limit hit",
            response=MagicMock(status_code=429),
            body=None
        ),
        mock_completion
    ]
    
    # Patch time.sleep to avoid waiting in tests
    with patch("time.sleep") as mock_sleep:
        adapter = GroqAdapter(api_key="valid-key")
        res = adapter.generate_completion(prompt="hello")
        
        assert res["text"] == "SUCCESS"
        assert mock_client.chat.completions.create.call_count == 2
        mock_sleep.assert_called_once()

# ----------------------------------------------------
# 5. Groq Provider Tests
# ----------------------------------------------------

def test_groq_provider_empty_log_failure():
    mock_adapter = MagicMock()
    provider = GroqProvider(adapter=mock_adapter)
    
    with pytest.raises(ProviderError, match="Log content is empty"):
        provider.analyze_incident(
            title="Title",
            service="Service",
            environment="Prod",
            severity="critical",
            tags=[],
            logs=""
        )

def test_groq_provider_self_correction_flow():
    mock_adapter = MagicMock()
    
    # First response: Invalid JSON (Missing fields)
    # Second response: Valid JSON matching LLMAnalysisOutput schema
    first_resp = {
        "text": "{\"root_cause\": {}}",  # Malformed for validation
        "model": "llama-3.3-70b-versatile",
        "execution_time_ms": 100,
        "prompt_tokens": 100,
        "completion_tokens": 10,
        "total_tokens": 110
    }
    
    valid_data = {
        "root_cause": {
            "title": "Postgres Pool Exhaustion",
            "description": "Exhausted connections",
            "confidence": 92.0
        },
        "severity": {
            "level": "Critical",
            "business_impact": "Direct Outage",
            "estimated_downtime": "15 minutes"
        },
        "resolution": {
            "steps": ["Restart pods"],
            "estimated_time": "5 mins"
        },
        "prevention": {
            "recommendations": ["Scale DB"],
            "best_practices": ["try-finally releases"],
            "infrastructure_improvements": ["deploy PgBouncer"],
            "monitoring_suggestions": ["latency alerts"],
            "code_improvements": ["eslint connection rules"]
        },
        "evidence": [
            {"source": "Stack Trace", "confidence": 98.0}
        ],
        "why_reasons": ["Exceeded pool limit of 100"],
        "summary": "Database connectivity failed."
    }
    
    second_resp = {
        "text": json.dumps(valid_data),
        "model": "llama-3.3-70b-versatile",
        "execution_time_ms": 150,
        "prompt_tokens": 120,
        "completion_tokens": 80,
        "total_tokens": 200
    }
    
    mock_adapter.generate_completion.side_effect = [first_resp, second_resp]
    
    provider = GroqProvider(adapter=mock_adapter)
    
    res = provider.analyze_incident(
        title="Postgres Connection Pool Exhaustion",
        service="billing-service",
        environment="Production",
        severity="critical",
        tags=["postgres"],
        logs="FATAL: remaining connection slots"
    )
    
    # Assert successful parse and mapping
    assert res["root_cause"]["primary_cause"] == "Postgres Pool Exhaustion"
    assert res["root_cause"]["explanation"] == "Exhausted connections"
    assert res["confidence"] == 92.0
    assert res["resolution"]["steps"] == ["Restart pods"]
    
    # Check trace metrics are aggregated
    assert res["_metrics"]["total_tokens"] == 310
    assert res["_metrics"]["execution_time_ms"] == 250
    assert mock_adapter.generate_completion.call_count == 2
