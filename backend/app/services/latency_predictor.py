from typing import Dict, Any

class LatencyPredictor:
    """Service to predict expected network delays, queue timing, and LLM inference generation duration."""
    
    @classmethod
    def predict_latency(cls, complexity_level: str, prompt_length: int) -> Dict[str, Any]:
        queue_time_ms = 45.0
        network_delay_ms = 115.0
        
        # Inference time scaling based on level
        if complexity_level == "Low":
            inference_time_ms = 220.0
        elif complexity_level == "Medium":
            inference_time_ms = 580.0
        elif complexity_level == "High":
            inference_time_ms = 1150.0
        else: # Critical
            inference_time_ms = 2100.0
            
        # Adjust for longer prompt logs
        inference_time_ms += (prompt_length / 1000.0) * 80.0
        expected = queue_time_ms + network_delay_ms + inference_time_ms
        
        return {
            "predicted_latency_ms": expected,
            "queue_time_ms": queue_time_ms,
            "inference_time_ms": inference_time_ms,
            "network_delay_ms": network_delay_ms
        }
