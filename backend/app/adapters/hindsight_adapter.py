from typing import Dict, Any, List
from app.core.logger import logger
from app.clients.hindsight_client import HindsightClient

class HindsightAdapter:
    """Adapter class translating local SRE entities to Hindsight vector models."""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.client = HindsightClient(api_key=api_key)

    def find_similar(self, query_text: str, limit: int = 3) -> List[Dict[str, Any]]:
        """Queries Hindsight memory space for similar incident histories."""
        logger.info(f"HindsightAdapter: Querying vector database for similarity search (limit: {limit})")
        if not query_text or not query_text.strip():
            logger.warning("HindsightAdapter: Search query is empty, skipping.")
            return []
            
        try:
            results = self.client.search(query=query_text, limit=limit)
            return results
        except Exception as e:
            logger.error(f"HindsightAdapter: Failed to query similar memories: {str(e)}")
            raise

    def save_memory(self, memory_data: Dict[str, Any]) -> Dict[str, Any]:
        """Indexes new incident patterns inside the Hindsight engine."""
        logger.info(f"HindsightAdapter: Saving incident memory to vector service (ID: {memory_data.get('incident_id')})")
        try:
            return self.client.save(memory_data)
        except Exception as e:
            logger.error(f"HindsightAdapter: Failed to index memory: {str(e)}")
            raise

    def update_memory(self, memory_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Updates stored metadata details inside Hindsight memory logs."""
        logger.info(f"HindsightAdapter: Updating index details for memory entry {memory_id}")
        try:
            return self.client.update(memory_id, updates)
        except Exception as e:
            logger.error(f"HindsightAdapter: Failed to update memory {memory_id}: {str(e)}")
            raise
