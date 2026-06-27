import os
import asyncio
from typing import Dict, Any, List
import cascadeflow
from cascadeflow import ModelConfig, CascadeAgent
from app.core.config import settings
from app.core.logger import logger
from app.core.exceptions import AdapterError

class CascadeflowAdapter:
    """Adapter class wrapping cascadeflow runtime intelligence SDK."""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        # Sync api key to environment for package usage
        os.environ["GROQ_API_KEY"] = api_key
        
        # Configure models
        self.m1 = ModelConfig(
            name="llama-3.1-8b-instant",
            provider="groq",
            quality_score=0.7,
            supports_tools=True,
            cost=0.00000005
        )
        self.m2 = ModelConfig(
            name="llama-3.3-70b-versatile",
            provider="groq",
            quality_score=0.9,
            supports_tools=True,
            cost=0.00000059
        )
        
        try:
            self.agent = CascadeAgent(
                models=[self.m1, self.m2],
                enable_cascade=True,
                verbose=settings.DEBUG
            )
        except Exception as e:
            logger.error(f"CascadeflowAdapter: Failed to initialize CascadeAgent: {str(e)}")
            raise AdapterError(service_name="cascadeflow", message=f"Init failure: {str(e)}")

    def run_cascade_sync(
        self,
        messages: List[Dict[str, Any]],
        strategy: str = "Balanced Mode"
    ) -> Dict[str, Any]:
        """Runs the cascadeflow agent execution synchronously using a new event loop."""
        
        # Configure target agent based on execution strategy presets
        if strategy == "Fast Mode":
            agent_to_use = CascadeAgent(models=[self.m1], enable_cascade=False, verbose=settings.DEBUG)
        elif strategy == "Premium Mode":
            agent_to_use = CascadeAgent(models=[self.m2], enable_cascade=False, verbose=settings.DEBUG)
        else: # Balanced Mode (Cascade routing active)
            agent_to_use = self.agent
            
        loop = asyncio.new_event_loop()
        try:
            asyncio.set_event_loop(loop)
            logger.info(f"CascadeflowAdapter: Launching query with strategy '{strategy}'")
            
            # Execute cascade agent run loop
            result = loop.run_until_complete(
                agent_to_use.run(
                    query=messages,
                    max_tokens=2048,
                    temperature=0.0
                )
            )
            
            res_dict = result.to_dict()
            metadata = res_dict.get("metadata", {})
            usage = metadata.get("usage", {})
            
            return {
                "text": res_dict.get("content", ""),
                "model": res_dict.get("model_used", ""),
                "total_cost": float(res_dict.get("total_cost", 0.000001)),
                "latency_ms": float(res_dict.get("latency_ms", 100.0)),
                "complexity": res_dict.get("complexity", "medium"),
                "routing_strategy": res_dict.get("routing_strategy", "direct"),
                "routing_reason": res_dict.get("reason", "Direct fallback"),
                "prompt_tokens": int(usage.get("input_tokens", len(str(messages)) // 4)),
                "completion_tokens": int(usage.get("output_tokens", 100)),
                "total_tokens": int(usage.get("total_tokens", 100)),
                "fallback_used": False
            }
        except Exception as e:
            logger.error(f"CascadeflowAdapter: Execution failed: {str(e)}")
            raise AdapterError(service_name="cascadeflow", message=str(e))
        finally:
            loop.close()

    def get_route_decision(self, incident_title: str, logs_len: int) -> Dict[str, Any]:
        """Backward compatibility mock method matching previous sprint calls."""
        logger.info("CascadeflowAdapter: Executing mock routing logic.")
        title_lower = incident_title.lower() if incident_title else ""
        if logs_len > 1000 or "pool" in title_lower or "database" in title_lower:
            return {
                "selected_model": "llama-3.3-70b-versatile",
                "routing_reason": "High complexity database context. Routed to Premium tier due to nested callbacks.",
                "latency": "820ms",
                "estimated_cost": "$0.0018",
                "tokens": "4820",
                "execution_time": "1.4s",
                "budget_status": "Optimal"
            }
        elif "oom" in title_lower or "redis" in title_lower:
            return {
                "selected_model": "llama-3.3-70b-versatile",
                "routing_reason": "Structured memory caching topology. Routed for key-value schema analysis.",
                "latency": "740ms",
                "estimated_cost": "$0.0022",
                "tokens": "3950",
                "execution_time": "1.1s",
                "budget_status": "Optimal"
            }
        return {
            "selected_model": "llama-3.1-8b-instant",
            "routing_reason": "Standard syntax check. Executing inside high-speed Flash tier.",
            "latency": "290ms",
            "estimated_cost": "$0.0003",
            "tokens": "1240",
            "execution_time": "0.4s",
            "budget_status": "Optimal"
        }
