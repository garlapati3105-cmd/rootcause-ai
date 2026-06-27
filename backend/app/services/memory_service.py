from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.adapters.hindsight_adapter import HindsightAdapter
from app.repositories.memory_repository import MemoryRepository
from app.core.config import settings
from app.schemas.memory import HindsightMatchOut
from app.database.models import MemoryEntry

# Import the new pipeline modules
from app.services.memory_query_builder import MemoryQueryBuilder
from app.services.memory_deduplicator import MemoryDeduplicator
from app.services.memory_ranker import MemoryRanker
from app.services.memory_compressor import MemoryCompressor

class MemoryService:
    """Service layer coordinating advanced Hindsight Memory operations and retrieval pipelines."""

    def __init__(self, db: Session):
        self.db = db
        self.adapter = HindsightAdapter(api_key=settings.HINDSIGHT_API_KEY)
        self.repo = MemoryRepository(db)

    def retrieve_memory_pipeline(
        self, 
        title: str, 
        logs: str, 
        service: str, 
        environment: str, 
        severity: str, 
        tags: List[str]
    ) -> Dict[str, Any]:
        """Runs the complete Retrieval Pipeline: Query -> Search -> Deduplicate -> Rank -> Compress."""
        # 1. Query Builder
        query = MemoryQueryBuilder.build_query(
            title=title,
            logs=logs,
            service=service,
            environment=environment,
            severity=severity,
            tags=tags
        )
        
        # 2. Hindsight Search (with error handling boundaries)
        try:
            raw_memories = self.adapter.find_similar(query_text=query, limit=5)
        except Exception as e:
            # Propagate up to provider to trigger fallback strategies
            raise
            
        # 3. Memory Deduplication
        deduplicated = MemoryDeduplicator.deduplicate(raw_memories)
        
        # 4. SRE Heuristic Ranking
        ranked = MemoryRanker.rank_memories(
            memories=deduplicated,
            current_service=service,
            current_environment=environment,
            current_severity=severity
        )
        
        # 5. Context Compression
        compressed = MemoryCompressor.compress_memories(ranked)
        
        # 6. Format Top Match and Explainability Details
        if ranked:
            top = ranked[0]
            sim_score = float(top.get("similarity", 0.0))
            if sim_score <= 1.0:
                sim_score *= 100.0
            sim_score = round(sim_score, 1)
            
            # Pack explainability and confidence tags into lessonsLearned text block
            explain_block = (
                f"{top.get('lessons_learned', 'No lessons recorded.')}\n\n"
                f"--- Memory Explainability ---\n"
                f"Matched Because: {top.get('matched_because')}\n"
                f"Weighted Rank Score: {top.get('weighted_score')}/100\n"
                f"Confidence level: {top.get('confidence')}"
            )
            
            hindsight_match = HindsightMatchOut(
                similarIncidentFound=True,
                incidentId=top.get("incident_id"),
                similarityScore=sim_score,
                previousRootCause=top.get("previous_root_cause"),
                previousResolution=top.get("previous_resolution"),
                lessonsLearned=explain_block,
                occurred=top.get("occurred"),
                resolvedBy=top.get("resolved_by"),
                recoveryTime=top.get("recovery_time")
            )
        else:
            hindsight_match = HindsightMatchOut(
                similarIncidentFound=False,
                lessonsLearned="[No relevant historical memory entries retrieved]"
            )
            
        return {
            "hindsight_match": hindsight_match,
            "compressed_context": compressed,
            "top_ranked_memories": ranked
        }

    def get_similar_incident(self, logs: str) -> HindsightMatchOut:
        """Fallback method preserving backward compatibility with previous analysis calls."""
        try:
            result = self.retrieve_memory_pipeline(
                title="Generic Incident Logs",
                logs=logs,
                service="unknown",
                environment="Production",
                severity="medium",
                tags=[]
            )
            return result["hindsight_match"]
        except Exception:
            # Graceful degradation fallback
            return HindsightMatchOut(similarIncidentFound=False)

    def get_all_memory_entries(self) -> List[MemoryEntry]:
        """Retrieves historical hindsight vector records stored in local SQLite database."""
        return self.repo.get_all()
