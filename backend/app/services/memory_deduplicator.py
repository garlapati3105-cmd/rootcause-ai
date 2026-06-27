from typing import List, Dict, Any
from app.core.logger import logger

class MemoryDeduplicator:
    """Service layer filtering and merging duplicate SRE historical memories."""
    
    @classmethod
    def deduplicate(cls, memories: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Removes duplicate incident IDs, keeping the higher quality/similarity record."""
        if not memories:
            return []

        logger.info(f"MemoryDeduplicator: Input count {len(memories)} entries.")
        seen_incidents: Dict[str, Dict[str, Any]] = {}
        
        for mem in memories:
            inc_id = mem.get("incident_id")
            if not inc_id:
                continue
                
            # If we haven't seen this incident, add it
            if inc_id not in seen_incidents:
                seen_incidents[inc_id] = mem
                continue
                
            # If we have seen it, determine which record is higher quality
            existing = seen_incidents[inc_id]
            
            # Metric 1: Higher Similarity
            sim_existing = existing.get("similarity", 0.0)
            sim_current = mem.get("similarity", 0.0)
            
            # Metric 2: Quality indicator (lessons learned filled)
            lessons_existing = bool(existing.get("lessons_learned"))
            lessons_current = bool(mem.get("lessons_learned"))
            
            # Selection rule:
            # Prefer current if:
            # - Current has lessons learned and existing does not
            # - Or if lessons learned presence is equal and current has a higher similarity score
            if (lessons_current and not lessons_existing) or \
               (lessons_current == lessons_existing and sim_current > sim_existing):
                logger.info(f"MemoryDeduplicator: Retaining higher quality duplicate for {inc_id}")
                seen_incidents[inc_id] = mem

        deduped_list = list(seen_incidents.values())
        logger.info(f"MemoryDeduplicator: Output count {len(deduped_list)} entries.")
        return deduped_list
