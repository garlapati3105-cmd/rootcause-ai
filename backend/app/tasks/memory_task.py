import time
from app.core.logger import logger
from app.core.config import settings
from app.database.database import SessionLocal
from app.repositories.incident_repository import IncidentRepository
from app.repositories.memory_repository import MemoryRepository
from app.services.memory_lifecycle import MemoryLifecycle
from app.adapters.hindsight_adapter import HindsightAdapter

def run_async_memory_index(incident_id: str, notes: str, lessons: str, tags: str) -> None:
    """Asynchronously indexes resolution and metadata inside the Hindsight Vector Engine."""
    logger.info(f"Background Tasks: Initiating memory indexing for Incident '{incident_id}'...")
    
    # Open background database session
    db = SessionLocal()
    try:
        inc_repo = IncidentRepository(db)
        mem_repo = MemoryRepository(db)
        
        incident = inc_repo.get_by_id(incident_id)
        memory_entry = mem_repo.get_by_incident_id(incident_id)
        
        if not incident or not memory_entry:
            logger.error(f"Background Tasks: Failed to locate incident or memory details for '{incident_id}'. Skipping index update.")
            return

        # Perform Hindsight adapter sync
        adapter = HindsightAdapter(api_key=settings.HINDSIGHT_API_KEY)
        tags_list = tags.split(",") if tags else []
        
        success = MemoryLifecycle.sync_to_hindsight(
            adapter=adapter,
            memory_entry=memory_entry,
            state="Verified" if len(lessons.strip()) > 30 else "Resolved",
            tags=tags_list,
            severity=incident.severity,
            env=incident.environment,
            service=incident.service_name
        )
        
        if success:
            logger.info(f"Background Tasks: Completed vector index updates. Memory of '{incident_id}' successfully updated.")
        else:
            logger.warning(f"Background Tasks: Hindsight sync returned failure status for '{incident_id}'.")
            
    except Exception as e:
        logger.error(f"Background Tasks: Exception during memory indexing for '{incident_id}': {str(e)}")
    finally:
        db.close()
