import pytest
from unittest.mock import MagicMock, patch
from sqlalchemy.orm import Session

from app.services.complexity_analyzer import ComplexityAnalyzer
from app.services.budget_manager import BudgetManager
from app.services.latency_predictor import LatencyPredictor
from app.services.model_selector import ModelSelector
from app.services.runtime_analytics import RuntimeAnalytics
from app.services.runtime_orchestrator import RuntimeOrchestrator
from app.schemas.analyze import IncidentForm
from app.database.models import Incident

def test_complexity_analyzer():
    res = ComplexityAnalyzer.analyze_complexity(
        title="Redis cluster eviction fail",
        logs="OOM maxmemory eviction failed",
        service="cache-service",
        severity="critical",
        environment="Prod"
    )
    assert res["complexity_score"] >= 45.0
    assert res["complexity_level"] in ["Medium", "High", "Critical"]

def test_latency_predictor():
    res = LatencyPredictor.predict_latency("High", 1000)
    assert res["predicted_latency_ms"] > 1000.0

def test_model_selector():
    # Budget denied
    res_no_budget = ModelSelector.select_model(80.0, False, "critical", 1500.0)
    assert res_no_budget["selected_model"] == "llama-3.1-8b-instant"
    assert res_no_budget["execution_strategy"] == "Fast Mode"

    # High complexity
    res_high = ModelSelector.select_model(90.0, True, "critical", 2500.0)
    assert res_high["selected_model"] == "llama-3.3-70b-versatile"
    assert res_high["execution_strategy"] == "Premium Mode"

def test_runtime_analytics_empty():
    db_mock = MagicMock(spec=Session)
    db_mock.execute.return_value.scalar_one_or_none.return_value = 0
    
    analytics = RuntimeAnalytics.get_analytics(db_mock)
    assert analytics["total_runs"] == 0
    assert analytics["health_status"] == "Healthy"

@patch("app.runtime_agents.analysis_agent.CascadeflowAdapter")
def test_runtime_orchestrator(mock_adapter_class):
    mock_adapter = MagicMock()
    mock_adapter_class.return_value = mock_adapter
    
    # Mock cascade response matching LLMAnalysisOutput schema
    mock_adapter.run_cascade_sync.return_value = {
        "text": '{"root_cause": {"title": "Db fail", "description": "Connection pool full", "confidence": 0.8}, "severity": {"level": "low", "business_impact": "None", "estimated_downtime": "15m"}, "resolution": {"steps": ["restart"], "estimated_time": "5m"}, "prevention": {"best_practices": ["pool"], "infrastructure_improvements": ["scales"], "monitoring_suggestions": ["metrics"], "code_improvements": ["close"]}, "why_reasons": ["locks"], "evidence": [{"source": "syslogs", "confidence": 0.8}], "summary": "DB pool exhaustion."}',
        "model": "llama-3.1-8b-instant",
        "total_cost": 0.00005,
        "prompt_tokens": 80,
        "completion_tokens": 40,
        "total_tokens": 120
    }

    db_mock = MagicMock(spec=Session)
    
    # Mock db queries for incident lookup
    mock_incident = Incident(
        id="INC-TEST",
        title="Db fail",
        service_name="db",
        environment="staging",
        severity="low",
        raw_log="logs"
    )
    db_mock.execute.return_value.scalars.return_value.first.return_value = mock_incident
    db_mock.execute.return_value.scalar_one_or_none.return_value = 0 # budget spend sum
    
    orchestrator = RuntimeOrchestrator(db_mock)
    
    form = IncidentForm(
        title="Db fail",
        service_name="db",
        environment="staging",
        severity="low",
        logs="logs",
        selected_tags=[]
    )
    
    result = orchestrator.analyze(form, "test-req")
    
    assert result.rootCause.primaryCause == "Db fail"
    assert result.runtime.selectedModel == "llama-3.1-8b-instant"
