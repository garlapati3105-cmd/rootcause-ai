import re
from typing import List, Dict, Any
from datetime import datetime
from app.core.logger import logger

class MemoryRanker:
    """Service to score and rank retrieved incident memories using SRE heuristics."""
    
    @classmethod
    def rank_memories(
        cls, 
        memories: List[Dict[str, Any]], 
        current_service: str, 
        current_environment: str, 
        current_severity: str
    ) -> List[Dict[str, Any]]:
        """Applies a multi-weighted ranking algorithm, returning the Top 3 memories."""
        if not memories:
            return []

        logger.info(f"MemoryRanker: Scoring and ranking {len(memories)} memory entries.")
        scored_memories = []
        
        for mem in memories:
            # 1. Similarity Score (40%)
            similarity = float(mem.get("similarity", 0.0))
            similarity_weight = 0.40
            similarity_score = similarity * similarity_weight
            
            # 2. Service Name Match (15%)
            service_match = 1.0 if str(mem.get("service_name")).lower() == current_service.lower() else 0.0
            service_weight = 0.15
            service_score = service_match * service_weight
            
            # 3. Severity Match (15%)
            severity_match = 1.0 if str(mem.get("severity")).lower() == current_severity.lower() else 0.0
            severity_weight = 0.15
            severity_score = severity_match * severity_weight
            
            # 4. Environment Match (10%)
            env_match = 1.0 if str(mem.get("environment")).lower() == current_environment.lower() else 0.0
            env_weight = 0.10
            env_score = env_match * env_weight
            
            # 5. Resolution Success Rate (10%)
            # Success is higher if resolution notes and lessons are present
            success_match = 1.0 if mem.get("previous_resolution") and mem.get("lessons_learned") else 0.5
            success_weight = 0.10
            success_score = success_match * success_weight
            
            # 6. Recovery Time (5%)
            # Lower recovery time is better. Convert '11 mins' -> 11
            recovery_str = str(mem.get("recovery_time", "N/A")).lower()
            recovery_mins = 60.0 # fallback default
            match = re.search(r"(\d+)", recovery_str)
            if match:
                recovery_mins = float(match.group(1))
            
            if recovery_mins <= 10.0:
                rec_score_val = 1.0
            elif recovery_mins <= 30.0:
                rec_score_val = 0.6
            else:
                rec_score_val = 0.2
                
            recovery_weight = 0.05
            recovery_score = rec_score_val * recovery_weight
            
            # 7. Incident Recency (5%)
            # Parse 'occurred' (e.g. '2026-06-25 06:49:12'). Newer = better.
            occurred_str = mem.get("occurred")
            recency_val = 0.2
            if occurred_str:
                try:
                    dt = datetime.strptime(occurred_str.split(".")[0], "%Y-%m-%d %H:%M:%S")
                    diff_days = (datetime.now() - dt).days
                    if diff_days <= 1:
                        recency_val = 1.0
                    elif diff_days <= 7:
                        recency_val = 0.8
                    elif diff_days <= 30:
                        recency_val = 0.5
                except Exception:
                    pass
            recency_weight = 0.05
            recency_score = recency_val * recency_weight
            
            # Aggregate Weighted Score
            total_weighted_score = (
                similarity_score + 
                service_score + 
                severity_score + 
                env_score + 
                success_score + 
                recovery_score + 
                recency_score
            )
            
            # 8. Explainability Tags
            reasons = []
            if service_match:
                reasons.append("Same service")
            if env_match:
                reasons.append("Same environment")
            if severity_match:
                reasons.append("Same severity")
            if similarity > 0.85:
                reasons.append("Similar failure signature")
            if "exception" in str(mem.get("previous_root_cause")).lower() or "error" in str(mem.get("previous_root_cause")).lower():
                reasons.append("Similar stack trace")
                
            matched_because = ", ".join(reasons) if reasons else "Similar diagnostic metadata"
            
            # 9. Memory Confidence
            if total_weighted_score >= 0.80:
                confidence = "High"
            elif total_weighted_score >= 0.55:
                confidence = "Medium"
            else:
                confidence = "Low"
                
            # Create a copy with rank metadata
            mem_scored = dict(mem)
            mem_scored["weighted_score"] = round(total_weighted_score * 100, 1)
            mem_scored["confidence"] = confidence
            mem_scored["matched_because"] = matched_because
            
            scored_memories.append(mem_scored)
            
        # Sort descending by weighted score
        scored_memories.sort(key=lambda x: x["weighted_score"], reverse=True)
        top_ranked = scored_memories[:3]
        logger.info(f"MemoryRanker: Top ranked incident ID: {top_ranked[0].get('incident_id')} with score {top_ranked[0].get('weighted_score')}%")
        return top_ranked
