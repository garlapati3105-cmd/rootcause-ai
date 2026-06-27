import uuid
import time
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.core.config import settings
from app.core.logger import logger
from app.database.models import Incident, AnalysisResult, RuntimeLog

# Import specialized agents
from app.runtime_agents.complexity_agent import ComplexityAgent
from app.runtime_agents.memory_agent import MemoryAgent
from app.runtime_agents.routing_agent import RoutingAgent
from app.runtime_agents.analysis_agent import AnalysisAgent
from app.adapters.cascadeflow_adapter import CascadeflowAdapter

# Import services
from app.services.runtime_decision_graph import RuntimeDecisionGraph
from app.services.context_builder import ContextBuilder
from app.services.prompt_augmenter import PromptAugmenter
from app.services.memory_lifecycle import MemoryLifecycle
from app.services.ai_trace_service import AITraceService
from app.repositories.incident_repository import IncidentRepository
from app.services.runtime_service import RuntimeService
from app.schemas.analyze import (
    IncidentForm, 
    AnalysisResultOut, 
    RootCauseData, 
    SeverityData, 
    SuggestedResolutionData, 
    PreventiveRecommendationsData, 
    ExplainabilityData, 
    RuntimeMetricsOut
)

class RuntimeOrchestrator:
    """The central Runtime Intelligence Engine coordinator using multi-agent execution graphs."""

    def __init__(self, db: Session):
        self.db = db
        self.incident_repo = IncidentRepository(db)
        self.runtime_service = RuntimeService(db)
        self.trace_service = AITraceService(db)
        # Instantiate execution analyzer/agent
        self.analysis_agent = AnalysisAgent(api_key=settings.GROQ_API_KEY)

    def analyze(self, form: IncidentForm, request_id: str = "unknown") -> AnalysisResultOut:
        logger.info(f"RuntimeOrchestrator: Beginning multi-agent execution for incident '{form.title}'")
        
        # 0. Get Incident details from database if registered
        statement = select(Incident).where(Incident.title == form.title)
        incident = self.db.execute(statement).scalars().first()
        incident_id = incident.id if incident else None
        
        # 1. Context extraction
        context = ContextBuilder.build_context(
            title=form.title,
            service=form.service_name,
            environment=form.environment,
            severity=form.severity,
            tags=form.selected_tags,
            raw_logs=form.logs
        )
        
        # 2. Invoke MemoryAgent (RAG Pipeline)
        memory_agent = MemoryAgent(self.db)
        memory_res = memory_agent.retrieve_context(
            title=form.title,
            logs=form.logs,
            service=form.service_name,
            environment=form.environment,
            severity=form.severity,
            tags=form.selected_tags
        )
        hindsight_match = memory_res["hindsight_match"]
        compressed_context = memory_res["compressed_context"]
        
        # 3. Augment logs with historical context
        augmented_logs = PromptAugmenter.augment_logs(context["logs"], compressed_context)
        
        # 4. Load SRE system prompts and user schemas
        from app.services.prompt_service import PromptService
        prompt_service = PromptService()
        prompt_info = prompt_service.get_all_prompts()
        system_prompt = prompt_info["system_prompt"]
        analysis_prompt_template = prompt_info["analysis_prompt"]
        json_schema = prompt_info["json_schema"]
        
        user_prompt = analysis_prompt_template.format(
            title=context["title"],
            service=context["service"],
            environment=context["environment"],
            severity=context["severity"],
            tags=context["tags"],
            logs=augmented_logs,
            json_schema=json_schema
        )
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]

        # 5. Invoke ComplexityAgent
        complexity = ComplexityAgent.analyze(
            title=form.title,
            logs=form.logs,
            service=form.service_name,
            severity=form.severity,
            environment=form.environment
        )
        comp_score = complexity["complexity_score"]
        comp_level = complexity["complexity_level"]
        
        # 6. Invoke RoutingAgent (incorporating Policy Engine and Cost Guard)
        routing_agent = RoutingAgent(self.db)
        route_decision = routing_agent.determine_route(
            severity=form.severity,
            environment=form.environment,
            logs_length=len(user_prompt),
            complexity_score=comp_score,
            complexity_level=comp_level
        )
        selected_model = route_decision["selected_model"]
        execution_strategy = route_decision["final_strategy"]
        routing_reason = route_decision["routing_reason"]
        runtime_confidence = route_decision["runtime_confidence"]
        policy_name = route_decision["policy_name"]
        expected_cost = route_decision["expected_cost"]
        cost_guard_details = route_decision["cost_guard_details"]
        budget_exceeded = route_decision["budget_exceeded"]
        
        # 7. Invoke AnalysisAgent (Executing final Llama model through cascadeflow)
        analysis_res = self.analysis_agent.analyze(
            messages=messages,
            strategy=execution_strategy,
            system_prompt=system_prompt,
            json_schema=json_schema,
            logs=form.logs,
            service_name=form.service_name,
            hindsight_matched=hindsight_match.similarIncidentFound,
            detected_keywords=context.get("detected_keywords", [])
        )
        
        validated_data = analysis_res["validated_data"]
        calibrated_conf = analysis_res["calibrated_confidence"]
        model_used = analysis_res["model_used"]
        actual_cost = analysis_res["cost"]
        actual_duration_ms = analysis_res["duration_ms"]
        prompt_tokens = analysis_res["prompt_tokens"]
        completion_tokens = analysis_res["completion_tokens"]
        total_tokens = analysis_res["total_tokens"]
        fallback_used = analysis_res["fallback_used"]

        # 8. Build Runtime Decision Graph for observability
        decision_graph = RuntimeDecisionGraph.build_standard_graph(
            incident_id=incident_id,
            complexity_score=comp_score,
            complexity_level=comp_level,
            expected_cost=expected_cost,
            predicted_latency_ms=actual_duration_ms * 0.9, # predicted approximation
            selected_model=model_used,
            execution_strategy=execution_strategy,
            policy_name=policy_name,
            actual_cost=actual_cost,
            actual_latency_ms=actual_duration_ms,
            fallback_used=fallback_used
        )
        serialized_graph = decision_graph.to_json()

        # 9. Format response objects
        root_cause = RootCauseData(
            primaryCause=validated_data["root_cause"]["title"],
            explanation=validated_data["root_cause"]["description"],
            confidence=calibrated_conf
        )
        
        severity = SeverityData(
            level=form.severity,
            businessImpact=validated_data["root_cause"].get(
                "business_impact", 
                f"Service '{form.service_name}' is experiencing outages blocking API requests."
            ),
            affectedServices=[form.service_name],
            affectedInfrastructure=[f"infra-{form.service_name}"],
            estimatedDowntime=validated_data["severity"].get("estimated_downtime", "15 minutes")
        )
        
        suggested_resolution = SuggestedResolutionData(
            steps=validated_data["resolution"]["steps"],
            estimatedResolutionTime=validated_data["resolution"]["estimated_time"]
        )
        
        prevention = PreventiveRecommendationsData(
            bestPractices=validated_data["prevention"]["best_practices"],
            infrastructureImprovements=validated_data["prevention"]["infrastructure_improvements"],
            monitoringSuggestions=validated_data["prevention"]["monitoring_suggestions"],
            codeImprovements=validated_data["prevention"]["code_improvements"]
        )
        
        explainability = ExplainabilityData(
            whyReasons=validated_data["why_reasons"],
            evidence=[
                {"source": item["source"], "score": int(item["confidence"])}
                for item in validated_data["evidence"]
            ]
        )

        # 10. Compile SRE explainability justify tag details
        explain_reasons_str = " | ".join(route_decision["explain_reasons"])
        full_routing_reason = (
            f"Strategy: {execution_strategy} | "
            f"Complexity: {comp_level} (Score: {comp_score:.1f}) | "
            f"Policy: {policy_name} | "
            f"Explainability: {explain_reasons_str} | "
            f"Fallback: {'Yes' if fallback_used else 'No'} | "
            f"Estimated Savings: ${cost_guard_details['estimated_savings']:.6f} | "
            f"Reason: {routing_reason} | "
            f"Graph: {serialized_graph}"
        )
        
        runtime_metrics = RuntimeMetricsOut(
            selectedModel=model_used,
            routingReason=full_routing_reason,
            latency=f"{actual_duration_ms}ms",
            estimatedCost=f"${actual_cost:.6f}",
            tokensUsed=str(total_tokens),
            executionTime=f"{actual_duration_ms / 1000.0:.2f}s",
            budgetStatus="Optimal" if not budget_exceeded else "Depleted"
        )
        
        # 11. Database Persistence operations
        if incident:
            # Save AnalysisResult
            analysis = incident.analysis
            if not analysis:
                analysis = AnalysisResult(
                    id=f"ANL-{uuid.uuid4().hex[:8].upper()}",
                    incident_id=incident.id,
                    root_cause={
                        "primary_cause": root_cause.primaryCause,
                        "explanation": root_cause.explanation,
                        "business_impact": severity.businessImpact
                    },
                    confidence=root_cause.confidence,
                    resolution={
                        "steps": suggested_resolution.steps,
                        "estimated_resolution_time": suggested_resolution.estimatedResolutionTime,
                        "estimated_downtime": severity.affectedServices[0] if severity.affectedServices else ""
                    },
                    prevention={
                        "best_practices": prevention.bestPractices,
                        "infrastructure_improvements": prevention.infrastructureImprovements,
                        "monitoring_suggestions": prevention.monitoringSuggestions,
                        "code_improvements": prevention.codeImprovements
                    },
                    explainability={
                        "why_reasons": explainability.whyReasons,
                        "evidence": [{"source": e.source, "score": e.score} for e in explainability.evidence]
                    }
                )
                self.db.add(analysis)
            else:
                analysis.root_cause = {
                    "primary_cause": root_cause.primaryCause,
                    "explanation": root_cause.explanation,
                    "business_impact": severity.businessImpact
                }
                analysis.confidence = root_cause.confidence
                analysis.resolution = {
                    "steps": suggested_resolution.steps,
                    "estimated_resolution_time": suggested_resolution.estimatedResolutionTime,
                    "estimated_downtime": severity.affectedServices[0] if severity.affectedServices else ""
                }
                analysis.prevention = {
                    "best_practices": prevention.bestPractices,
                    "infrastructure_improvements": prevention.infrastructureImprovements,
                    "monitoring_suggestions": prevention.monitoringSuggestions,
                    "code_improvements": prevention.codeImprovements
                }
                analysis.explainability = {
                    "why_reasons": explainability.whyReasons,
                    "evidence": [{"source": e.source, "score": e.score} for e in explainability.evidence]
                }
            
            # Save RuntimeLog
            self.runtime_service.save_runtime_log(
                incident_id=incident.id,
                selected_model=runtime_metrics.selectedModel,
                routing_reason=runtime_metrics.routingReason,
                latency=runtime_metrics.latency,
                estimated_cost=runtime_metrics.estimatedCost,
                tokens=runtime_metrics.tokensUsed,
                execution_time=runtime_metrics.executionTime,
                budget_status=runtime_metrics.budgetStatus
            )
            self.db.commit()
            
            # Save AITraceLog
            self.trace_service.log_trace(
                request_id=request_id,
                provider="groq",
                model=model_used,
                prompt_version=prompt_info["version"],
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
                total_tokens=total_tokens,
                execution_time_ms=actual_duration_ms,
                estimated_cost=actual_cost,
                success=True,
                incident_id=incident.id
            )
            
            # Save MemoryEntry
            try:
                MemoryLifecycle.create_initial_memory(
                    db=self.db,
                    incident=incident,
                    primary_cause=root_cause.primaryCause,
                    resolution_steps=suggested_resolution.steps,
                    lessons=prevention.bestPractices,
                    recovery_time=suggested_resolution.estimatedResolutionTime,
                    tags=form.selected_tags
                )
            except Exception as e:
                logger.error(f"RuntimeOrchestrator: Memory creation failed: {str(e)}")

        # 12. Compile interactive SRE timeline stages
        from app.services.analysis_service import AnalysisService
        dummy_service = AnalysisService(self.db)
        timeline_nodes = dummy_service._generate_timeline_nodes(form.title, hindsight_match, runtime_metrics)
        
        return AnalysisResultOut(
            rootCause=root_cause,
            severity=severity,
            suggestedResolution=suggested_resolution,
            preventiveRecommendations=prevention,
            explainability=explainability,
            interactiveTimeline=timeline_nodes,
            hindsight=hindsight_match,
            runtime=runtime_metrics
        )
