import pytest
from unittest.mock import MagicMock, patch
from sqlalchemy.orm import Session
from app.services.runtime_health import RuntimeHealth

def test_runtime_health_empty():
    db_mock = MagicMock(spec=Session)
    
    # Mock database execute scalar to return 0 runs
    db_mock.execute.return_value.scalar_one_or_none.return_value = 0
    
    res = RuntimeHealth.check_health(db_mock)
    assert res["status"] == "Healthy"
    assert res["failure_rate"] == "0%"

@patch("app.services.budget_manager.BudgetManager.get_todays_spend")
def test_runtime_health_states(mock_spend):
    db_mock = MagicMock(spec=Session)
    mock_spend.return_value = 0.0
    
    # 1. Test Healthy State (10 runs, 0 fails, low latency)
    db_mock.execute.return_value.scalar_one_or_none.side_effect = [10, 0, 500.0]
    res = RuntimeHealth.check_health(db_mock)
    assert res["status"] == "Healthy"
    
    # 2. Test Degraded State (10 runs, 1 fail = 10% failure rate)
    db_mock.execute.return_value.scalar_one_or_none.side_effect = [10, 1, 600.0]
    res = RuntimeHealth.check_health(db_mock)
    assert res["status"] == "Degraded"

    # 3. Test Unavailable State (10 runs, 3 fails = 30% failure rate)
    db_mock.execute.return_value.scalar_one_or_none.side_effect = [10, 3, 700.0]
    res = RuntimeHealth.check_health(db_mock)
    assert res["status"] == "Unavailable"
