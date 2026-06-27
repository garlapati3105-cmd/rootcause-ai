from typing import List, Dict, Any
from app.core.logger import logger

class MemoryCompressor:
    """Service to compress verbose historical incidents into concise summaries for LLM prompt contexts."""
    
    @classmethod
    def compress_memories(cls, memories: List[Dict[str, Any]]) -> str:
        """Transforms a list of memories into a single concise string context block."""
        if not memories:
            return "[No relevant historical memory entries retrieved]"

        logger.info(f"MemoryCompressor: Compressing {len(memories)} memories.")
        compressed_blocks = []
        
        for index, mem in enumerate(memories, 1):
            inc_id = mem.get("incident_id", "UNKNOWN-INC")
            root_cause = mem.get("previous_root_cause", "No historical root cause logged.")
            resolution = mem.get("previous_resolution", "No resolution steps recorded.")
            lessons = mem.get("lessons_learned", "No lessons recorded.")
            recovery = mem.get("recovery_time", "N/A")
            weighted_score = mem.get("weighted_score", 0.0)
            matched_because = mem.get("matched_because", "Similar failure logs")
            
            # Keep the context extremely tight and structured
            block = (
                f"--- Historical Incident #{index} [{inc_id}] ---\n"
                f"Match Score: {weighted_score}% ({matched_because})\n"
                f"Root Cause: {root_cause.strip()}\n"
                f"Resolution Action: {resolution.strip()}\n"
                f"Lessons Learned: {lessons.strip()}\n"
                f"Recovery Time: {recovery}\n"
            )
            compressed_blocks.append(block)
            
        final_context = "\n".join(compressed_blocks)
        return final_context
