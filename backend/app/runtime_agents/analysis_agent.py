import time
from typing import Dict, Any, List
from app.adapters.cascadeflow_adapter import CascadeflowAdapter
from app.services.json_validator import JSONValidator, LLMAnalysisOutput
from app.services.confidence_service import ConfidenceService
from app.core.config import settings
from app.core.logger import logger
from app.core.exceptions import ProviderError

class AnalysisAgent:
    """Specialized runtime agent to execute incident analysis and validate JSON schemas."""
    
    def __init__(self, api_key: str):
        self.adapter = CascadeflowAdapter(api_key=api_key)

    def analyze(
        self,
        messages: List[Dict[str, Any]],
        strategy: str,
        system_prompt: str,
        json_schema: str,
        logs: str,
        service_name: str,
        hindsight_matched: bool,
        detected_keywords: List[str]
    ) -> Dict[str, Any]:
        logger.info(f"AnalysisAgent: Initiating diagnostic run with strategy '{strategy}'")
        
        start_time = time.time()
        
        # 1. Execute run
        try:
            exec_result = self.adapter.run_cascade_sync(messages=messages, strategy=strategy)
        except Exception as e:
            logger.warning(f"AnalysisAgent: Primary strategy failed: {str(e)}. Running Cost-Optimized Fast Mode fallback...")
            # Direct fallback
            exec_result = self.adapter.run_cascade_sync(messages=messages, strategy="Fast Mode")
            exec_result["fallback_used"] = True

        duration_ms = int((time.time() - start_time) * 1000)
        raw_text = exec_result["text"]
        model_used = exec_result["model"]
        cost = exec_result["total_cost"]
        prompt_tokens = exec_result["prompt_tokens"]
        completion_tokens = exec_result["completion_tokens"]
        total_tokens = exec_result["total_tokens"]
        fallback_used = exec_result.get("fallback_used", False)

        # 2. Schema Validation with Self-Correction
        validated_data = None
        try:
            validated_data = JSONValidator.validate_response(raw_text, LLMAnalysisOutput)
        except Exception as e:
            logger.warning(f"AnalysisAgent: Validation error: {str(e)}. Performing self-correction retry...")
            correction_instruction = (
                f"Your previous response did not match the JSON schema.\n"
                f"Validation Error: {str(e)}\n"
                f"Original Response was: {raw_text}\n"
                f"Please correct the output. Return ONLY valid JSON matching this schema: {json_schema}"
            )
            correction_msgs = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": correction_instruction}
            ]
            try:
                corr_res = self.adapter.run_cascade_sync(messages=correction_msgs, strategy="Fast Mode")
                validated_data = JSONValidator.validate_response(corr_res["text"], LLMAnalysisOutput)
                
                # Add correction costs
                cost += corr_res["total_cost"]
                prompt_tokens += corr_res["prompt_tokens"]
                completion_tokens += corr_res["completion_tokens"]
                total_tokens += corr_res["total_tokens"]
            except Exception as final_e:
                logger.error(f"AnalysisAgent: Self-correction failed: {str(final_e)}")
                raise ProviderError(f"Validation failed after correction: {str(final_e)}")

        # 3. Confidence Calibration
        calibrated_conf = ConfidenceService.calibrate_confidence(
            raw_confidence=validated_data["root_cause"]["confidence"],
            logs=logs,
            service_name=service_name,
            hindsight_matched=hindsight_matched,
            keywords=detected_keywords
        )

        return {
            "validated_data": validated_data,
            "calibrated_confidence": calibrated_conf,
            "model_used": model_used,
            "cost": cost,
            "duration_ms": duration_ms,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": total_tokens,
            "fallback_used": fallback_used
        }
