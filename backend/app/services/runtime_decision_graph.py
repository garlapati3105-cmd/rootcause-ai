import json
from typing import Dict, Any, List

class RuntimeDecisionGraph:
    """Represents a serializable execution trace graph mapping LLM runtime decision paths."""
    
    def __init__(self):
        self.nodes = []
        self.edges = []

    def add_node(self, node_id: str, label: str, status: str = "completed", details: str = ""):
        self.nodes.append({
            "id": node_id,
            "label": label,
            "status": status,
            "details": details
        })

    def add_edge(self, source_id: str, target_id: str):
        self.edges.append({
            "source": source_id,
            "target": target_id
        })

    def to_dict(self) -> Dict[str, Any]:
        return {
            "nodes": self.nodes,
            "edges": self.edges
        }

    def to_json(self) -> str:
        return json.dumps(self.to_dict())

    @classmethod
    def build_standard_graph(
        cls,
        incident_id: str,
        complexity_score: float,
        complexity_level: str,
        expected_cost: float,
        predicted_latency_ms: float,
        selected_model: str,
        execution_strategy: str,
        policy_name: str,
        actual_cost: float,
        actual_latency_ms: float,
        fallback_used: bool
    ) -> "RuntimeDecisionGraph":
        graph = cls()
        
        # Add sequential execution nodes
        graph.add_node("start", "Incident Incoming", details=f"Incident ID: {incident_id or 'unsaved-new'}")
        
        graph.add_node(
            "complexity", 
            "Complexity Analysis", 
            details=f"Score: {complexity_score:.1f} ({complexity_level})"
        )
        
        graph.add_node(
            "budget", 
            "Budget Evaluation", 
            details=f"Estimated Cost: ${expected_cost:.6f}"
        )
        
        graph.add_node(
            "latency_pred", 
            "Latency Prediction", 
            details=f"Expected: {predicted_latency_ms:.0f}ms"
        )
        
        graph.add_node(
            "policy",
            "Policy Evaluation",
            details=f"Applied Policy: {policy_name}"
        )
        
        graph.add_node(
            "selector", 
            "Model Selection", 
            details=f"Target: {selected_model}"
        )
        
        graph.add_node(
            "strategy", 
            "Execution Strategy", 
            details=f"Mode: {execution_strategy}"
        )
        
        exec_status = "completed"
        if fallback_used:
            exec_status = "degraded"
            
        graph.add_node(
            "execution", 
            "LLM Execution (cascadeflow)", 
            status=exec_status,
            details=f"Model: {selected_model} | Latency: {actual_latency_ms}ms"
        )
        
        graph.add_node(
            "response", 
            "Structured Response Generation", 
            details=f"Cost: ${actual_cost:.6f}"
        )
        
        # Connect nodes sequentially
        graph.add_edge("start", "complexity")
        graph.add_edge("complexity", "budget")
        graph.add_edge("budget", "latency_pred")
        graph.add_edge("latency_pred", "policy")
        graph.add_edge("policy", "selector")
        graph.add_edge("selector", "strategy")
        graph.add_edge("strategy", "execution")
        graph.add_edge("execution", "response")
        
        return graph
