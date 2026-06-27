import pytest
from app.services.runtime_policy_engine import RuntimePolicyEngine

def test_policy_engine_rules():
    # 1. Budget Exceeded override
    res = RuntimePolicyEngine.evaluate_policy(
        severity="critical",
        environment="Prod",
        logs_length=5000,
        budget_exceeded=True
    )
    assert res["strategy"] == "Fast Mode"
    assert "Budget Limits" in res["policy_name"]

    # 2. Production SLA Policy
    res = RuntimePolicyEngine.evaluate_policy(
        severity="low",
        environment="Prod",
        logs_length=500,
        budget_exceeded=False
    )
    assert res["strategy"] == "Premium Mode"
    assert "Production SLA" in res["policy_name"]

    # 3. Critical Severity Policy
    res = RuntimePolicyEngine.evaluate_policy(
        severity="critical",
        environment="staging",
        logs_length=500,
        budget_exceeded=False
    )
    assert res["strategy"] == "Premium Mode"
    assert "Critical Severity" in res["policy_name"]

    # 4. Large Logs Policy
    res = RuntimePolicyEngine.evaluate_policy(
        severity="low",
        environment="staging",
        logs_length=5000,
        budget_exceeded=False
    )
    assert res["strategy"] == "Balanced Mode"
    assert "Large Logs" in res["policy_name"]

    # 5. Non-prod Policy
    res = RuntimePolicyEngine.evaluate_policy(
        severity="low",
        environment="development",
        logs_length=500,
        budget_exceeded=False
    )
    assert res["strategy"] == "Fast Mode"
    assert "Cost Optimization" in res["policy_name"]
