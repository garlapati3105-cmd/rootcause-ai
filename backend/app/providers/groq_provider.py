from typing import Dict, Any, List
from app.providers.base_provider import BaseProvider
from app.adapters.groq_adapter import GroqAdapter
from app.services.prompt_service import PromptService
from app.services.context_builder import ContextBuilder
from app.services.json_validator import JSONValidator, LLMAnalysisOutput
from app.core.exceptions import ProviderError, AdapterError
from app.core.logger import logger
from pydantic import ValidationError

class GroqProvider(BaseProvider):
    """Groq LLM diagnostics provider integration using structured validation and templates."""
    
    def __init__(self, adapter: GroqAdapter):
        self.adapter = adapter
        self.prompt_service = PromptService()

    def analyze_incident(
        self,
        title: str,
        service: str,
        environment: str,
        severity: str,
        tags: List[str],
        logs: str
    ) -> Dict[str, Any]:
        """
        Orchestrates logs cleaning, memory pipeline queries, prompt augmentation,
        LLM completion, validation, and correction loops.
        """
        # Validate empty logs early to avoid wasting API tokens
        if not logs or not logs.strip():
            raise ProviderError("Log content is empty. Diagnostics cannot run without error log telemetry.")

        # 1. Optimize logs using ContextBuilder
        context = ContextBuilder.build_context(
            title=title,
            service=service,
            environment=environment,
            severity=severity,
            tags=tags,
            raw_logs=logs
        )

        # 2. Retrieve memories via Hindsight pipeline (with fallback boundaries)
        from app.database.database import SessionLocal
        from app.services.memory_service import MemoryService
        from app.schemas.memory import HindsightMatchOut
        from app.services.prompt_augmenter import PromptAugmenter
        
        hindsight_match = None
        compressed_context = "[No relevant historical memory entries retrieved]"
        hindsight_skipped = False
        
        db = SessionLocal()
        try:
            memory_service = MemoryService(db)
            pipeline_res = memory_service.retrieve_memory_pipeline(
                title=title,
                logs=logs,
                service=service,
                environment=environment,
                severity=severity,
                tags=tags
            )
            hindsight_match = pipeline_res["hindsight_match"]
            compressed_context = pipeline_res["compressed_context"]
        except Exception as e:
            logger.error(f"GroqProvider: Hindsight memory retrieval failed. Running Groq-only fallback: {str(e)}")
            hindsight_skipped = True
            hindsight_match = HindsightMatchOut(
                similarIncidentFound=False,
                lessonsLearned=f"[Hindsight memory retrieval skipped: service unavailable]\nDetails: {str(e)}"
            )
        finally:
            db.close()

        # 3. Retrieve Prompts
        prompt_info = self.prompt_service.get_all_prompts()
        system_prompt = prompt_info["system_prompt"]
        analysis_prompt_template = prompt_info["analysis_prompt"]
        json_schema = prompt_info["json_schema"]

        # 4. Augment User Prompt logs with compressed history
        augmented_logs = PromptAugmenter.augment_logs(context["logs"], compressed_context)

        # 5. Assemble User Prompt
        user_prompt = analysis_prompt_template.format(
            title=context["title"],
            service=context["service"],
            environment=context["environment"],
            severity=context["severity"],
            tags=context["tags"],
            logs=augmented_logs,
            json_schema=json_schema
        )

        model_name = getattr(self.adapter, "api_key", "") # check adapter model fallback
        
        # 6. Call Groq Adapter (using JSON mode)
        completion_result = None
        try:
            from app.core.config import settings
            completion_result = self.adapter.generate_completion(
                prompt=user_prompt,
                system_prompt=system_prompt,
                model=settings.GROQ_MODEL,
                temperature=0.0,
                response_format={"type": "json_object"}
            )
        except AdapterError as e:
            # Propagate adapter errors (e.g. Rate limits, invalid key)
            raise e
        except Exception as e:
            raise ProviderError(f"Unexpected adapter failure: {str(e)}")

        raw_text = completion_result["text"]

        # 7. Run structured validation and repair loop
        validated_data = None
        try:
            validated_data = JSONValidator.validate_response(raw_text, LLMAnalysisOutput)
        except (ValueError, ValidationError) as e:
            logger.warning(f"Groq output validation failed: {str(e)}. Triggering self-correction retry...")
            
            # Correction prompt instructions
            correction_instruction = (
                f"Your previous response did not match the required JSON schema.\n"
                f"Validation Error Details: {str(e)}\n"
                f"Original Response was: {raw_text}\n"
                f"Please correct any formatting errors, missing required fields, or incorrect types.\n"
                f"Return ONLY valid JSON matching this schema: {json_schema}"
            )
            
            # Call adapter for retry
            try:
                retry_result = self.adapter.generate_completion(
                    prompt=correction_instruction,
                    system_prompt=system_prompt,
                    model=settings.GROQ_MODEL,
                    temperature=0.0,
                    response_format={"type": "json_object"}
                )
                completion_result["execution_time_ms"] += retry_result["execution_time_ms"]
                completion_result["prompt_tokens"] += retry_result["prompt_tokens"]
                completion_result["completion_tokens"] += retry_result["completion_tokens"]
                completion_result["total_tokens"] += retry_result["total_tokens"]
                completion_result["text"] = retry_result["text"]
                
                # Second validation check
                validated_data = JSONValidator.validate_response(retry_result["text"], LLMAnalysisOutput)
            except (ValueError, ValidationError) as final_e:
                logger.error(f"Groq output validation failed on self-correction retry: {str(final_e)}")
                raise ProviderError(
                    f"Groq SRE Agent failed to generate validated JSON output. Schema validation error: {str(final_e)}"
                )

        # 8. Build the mapped dictionary structure matching AnalysisService expectations
        mapped_result = {
            "root_cause": {
                "primary_cause": validated_data["root_cause"]["title"],
                "explanation": validated_data["root_cause"]["description"],
                "business_impact": validated_data["severity"]["business_impact"]
            },
            "confidence": float(validated_data["root_cause"]["confidence"]),
            "resolution": {
                "steps": validated_data["resolution"]["steps"],
                "estimated_resolution_time": validated_data["resolution"]["estimated_time"],
                "estimated_downtime": validated_data["severity"]["estimated_downtime"]
            },
            "prevention": {
                "best_practices": validated_data["prevention"]["best_practices"] if validated_data["prevention"]["best_practices"] else validated_data["prevention"]["recommendations"],
                "infrastructure_improvements": validated_data["prevention"]["infrastructure_improvements"],
                "monitoring_suggestions": validated_data["prevention"]["monitoring_suggestions"],
                "code_improvements": validated_data["prevention"]["code_improvements"]
            },
            "explainability": {
                "why_reasons": validated_data["why_reasons"] if validated_data["why_reasons"] else ["Log trace error matches template pattern."],
                "evidence": [
                    {
                        "source": item["source"],
                        "score": int(item["confidence"])
                    }
                    for item in validated_data["evidence"]
                ]
            },
            "summary": validated_data["summary"],
            "hindsight_match": hindsight_match,  # Returned back to service layer orchestrator
            "_metrics": {
                "model": completion_result["model"],
                "execution_time_ms": completion_result["execution_time_ms"],
                "prompt_tokens": completion_result["prompt_tokens"],
                "completion_tokens": completion_result["completion_tokens"],
                "total_tokens": completion_result["total_tokens"],
                "prompt_version": prompt_info["version"],
                "success": True,
                "error_message": None,
                "hindsight_skipped": hindsight_skipped
            }
        }

        return mapped_result
