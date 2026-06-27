import pytest
import json
from app.services.runtime_decision_graph import RuntimeDecisionGraph

def test_decision_graph_serialization():
    graph = RuntimeDecisionGraph.build_standard_graph(
        incident_id="INC-1",
        complexity_score=45.2,
        complexity_level="Medium",
        expected_cost=0.00012,
        predicted_latency_ms=500.0,
        selected_model="llama-3.1-8b-instant",
        execution_strategy="Fast Mode",
        policy_name="Dev Cost Optimization Policy",
        actual_cost=0.00008,
        actual_latency_ms=450.0,
        fallback_used=False
    )
    
    res_dict = graph.to_dict()
    assert len(res_dict["nodes"]) == 9
    assert len(res_dict["edges"]) == 8
    
    # Check node identities
    node_ids = [n["id"] for n in res_dict["nodes"]]
    assert "start" in node_ids
    assert "complexity" in node_ids
    assert "strategy" in node_ids
    assert "execution" in node_ids
    assert "response" in node_ids
    
    # Validate json string format
    json_str = graph.to_json()
    parsed = json.loads(json_str)
    assert parsed["nodes"][1]["label"] == "Complexity Analysis"
