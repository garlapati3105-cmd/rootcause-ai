import pytest
from unittest.mock import MagicMock, patch
from sqlalchemy.orm import Session
from app.runtime_agents.complexity_agent import ComplexityAgent
from app.runtime_agents.memory_agent import MemoryAgent
from app.runtime_agents.routing_agent import RoutingAgent
from app.runtime_agents.analysis_agent import AnalysisAgent
from app.schemas.analyze import HindsightMatchOut

def test_complexity_agent():
    # Low complexity HTTP 404
    res_low = ComplexityAgent.analyze("Simple page not found", "GET /non-existent HTTP/1.1 404", "api", "low", "Dev")
    assert res_low["complexity_level"] == "Low"
    assert res_low["complexity_score"] < 30.0

    # Critical complexity
    long_crit_logs = (
        "ERROR: postgres connection pool exhaustion and cluster eviction failure\n"
        + "at src/db.py:22\n" * 100
        + "EXCEPTION: database connection failure\n"
        + "FATAL: transaction locking error\n"
        + "FAIL: server crash"
    )
    res_crit = ComplexityAgent.analyze(
        "Prod Postgres Failover Outage",
        long_crit_logs,
        "database",
        "critical",
        "Prod"
    )
    assert res_crit["complexity_level"] == "Critical"
    assert res_crit["complexity_score"] >= 85.0

def test_memory_agent():
    db_mock = MagicMock(spec=Session)
    agent = MemoryAgent(db_mock)
    
    # Mock retrieve_memory_pipeline success
    mock_pipeline = {
        "hindsight_match": HindsightMatchOut(similarIncidentFound=True, lessonsLearned="Check LRU config"),
        "compressed_context": "Compressed LRU details"
    }
    with patch.object(agent.memory_service, "retrieve_memory_pipeline", return_value=mock_pipeline):
        res = agent.retrieve_context("Redis outage", "logs", "cache", "Prod", "high", [])
        assert res["skipped"] is False
        assert "LRU details" in res["compressed_context"]

def test_routing_agent():
    db_mock = MagicMock(spec=Session)
    agent = RoutingAgent(db_mock)
    
    # Mock budget manager spend
    with patch("app.services.budget_manager.BudgetManager.get_todays_spend", return_value=0.0):
        # Dev environment -> Fast Mode (Llama 8B)
        route_dev = agent.determine_route("low", "Dev", 500, 20.0, "Low")
        assert route_dev["final_strategy"] == "Fast Mode"
        assert "llama-3.1-8b-instant" in route_dev["selected_model"]

        # Prod environment -> Premium Mode (Llama 70B)
        route_prod = agent.determine_route("critical", "Prod", 2000, 90.0, "Critical")
        assert route_prod["final_strategy"] == "Premium Mode"
        assert "llama-3.3-70b-versatile" in route_prod["selected_model"]

@patch("app.runtime_agents.analysis_agent.CascadeflowAdapter")
def test_analysis_agent(mock_adapter_class):
    mock_adapter = MagicMock()
    mock_adapter_class.return_value = mock_adapter
    
    # Success on first attempt with fully compliant schema JSON
    mock_adapter.run_cascade_sync.return_value = {
        "text": '{"root_cause": {"title": "OOM", "description": "Out of memory", "confidence": 0.95}, "severity": {"level": "critical", "business_impact": "Down", "estimated_downtime": "15m"}, "resolution": {"steps": ["restart"], "estimated_time": "5m"}, "prevention": {"best_practices": ["monitor"], "infrastructure_improvements": ["ram"], "monitoring_suggestions": ["alerts"], "code_improvements": ["gc"]}, "why_reasons": ["leak"], "evidence": [{"source": "syslogs", "confidence": 0.9}], "summary": "Out of memory error."}',
        "model": "llama-3.1-8b-instant",
        "total_cost": 0.0001,
        "prompt_tokens": 100,
        "completion_tokens": 50,
        "total_tokens": 150
    }
    
    agent = AnalysisAgent(api_key="mock-key")
    res = agent.analyze([], "Fast Mode", "sys", "json", "logs", "service", False, [])
    
    assert res["fallback_used"] is False
    assert res["validated_data"]["root_cause"]["title"] == "OOM"
    assert res["model_used"] == "llama-3.1-8b-instant"
