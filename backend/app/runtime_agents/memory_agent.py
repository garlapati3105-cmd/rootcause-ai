from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.services.memory_service import MemoryService
from app.schemas.analyze import HindsightMatchOut
from app.core.logger import logger

class MemoryAgent:
    """Specialized runtime agent to interface with the Hindsight Memory Engine."""
    
    def __init__(self, db: Session):
        self.db = db
        self.memory_service = MemoryService(db)

    def retrieve_context(
        self,
        title: str,
        logs: str,
        service: str,
        environment: str,
        severity: str,
        tags: List[str]
    ) -> Dict[str, Any]:
        logger.info("MemoryAgent: Retrieving relevant operation memory context from Hindsight...")
        try:
            pipeline_res = self.memory_service.retrieve_memory_pipeline(
                title=title,
                logs=logs,
                service=service,
                environment=environment,
                severity=severity,
                tags=tags
            )
            return {
                "hindsight_match": pipeline_res["hindsight_match"],
                "compressed_context": pipeline_res["compressed_context"],
                "skipped": False,
                "reason": "Success"
            }
        except Exception as e:
            logger.error(f"MemoryAgent: Vector memory retrieval failed: {str(e)}")
            fallback_match = HindsightMatchOut(
                similarIncidentFound=False,
                lessonsLearned=f"[Hindsight memory retrieval skipped: service unavailable]\nDetails: {str(e)}"
            )
            return {
                "hindsight_match": fallback_match,
                "compressed_context": "[No relevant historical memory entries retrieved]",
                "skipped": True,
                "reason": str(e)
            }
        
