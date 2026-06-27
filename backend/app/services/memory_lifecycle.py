import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from app.database.models import Incident, MemoryEntry
from app.repositories.memory_repository import MemoryRepository
from app.adapters.hindsight_adapter import HindsightAdapter
from app.core.config import settings
from app.core.logger import logger

class MemoryLifecycle:
    """Service to manage SRE memory lifecycle states and synchronize local database tables with Hindsight."""
    
    @classmethod
    def sync_to_hindsight(cls, adapter: HindsightAdapter, memory_entry: MemoryEntry, state: str, tags: list, severity: str, env: str, service: str) -> bool:
        """Helper to invoke Hindsight indexing and push state changes."""
        payload = {
            "incident_id": memory_entry.incident_id,
            "previous_root_cause": memory_entry.previous_root_cause,
            "previous_resolution": memory_entry.previous_resolution,
            "lessons_learned": memory_entry.lessons_learned,
            "occurred": memory_entry.occurred,
            "resolved_by": memory_entry.resolved_by,
            "recovery_time": memory_entry.recovery_time,
            "similarity": memory_entry.similarity,
            # Managed Lifecycle Metadata
            "lifecycle_state": state,
            "tags": tags,
            "severity": severity,
            "environment": env,
            "service_name": service,
            "updated_at": datetime.now().isoformat()
        }
        try:
            adapter.save_memory(payload)
            logger.info(f"MemoryLifecycle: Successfully synchronized lifecycle state '{state}' to Hindsight.")
            return True
        except Exception as e:
            logger.error(f"MemoryLifecycle: Failed to synchronize lifecycle to Hindsight: {str(e)}")
            return False

    @classmethod
    def create_initial_memory(
        cls, 
        db: Session, 
        incident: Incident, 
        primary_cause: str, 
        resolution_steps: list, 
        lessons: list, 
        recovery_time: str,
        tags: list = None
    ) -> MemoryEntry:
        """Automatically registers a new memory pattern inside SQLite and Hindsight after AI analysis."""
        repo = MemoryRepository(db)
        
        # Check if memory already exists to prevent duplicate storage
        existing = repo.get_by_incident_id(incident.id)
        if existing:
            logger.info(f"MemoryLifecycle: Memory for incident '{incident.id}' already exists. Skipping duplicate creation.")
            return existing

        logger.info(f"MemoryLifecycle: Creating initial memory for incident '{incident.id}'...")
        
        # Parse list elements
        res_str = "; ".join(resolution_steps) if isinstance(resolution_steps, list) else str(resolution_steps)
        les_str = "; ".join(lessons) if isinstance(lessons, list) else str(lessons)
        
        memory_entry = MemoryEntry(
            id=f"MEM-{uuid.uuid4().hex[:8].upper()}",
            incident_id=incident.id,
            similarity=100.0,  # Seed similarity
            previous_root_cause=primary_cause,
            previous_resolution=res_str or "No resolved actions recorded.",
            lessons_learned=les_str or "No lessons recorded.",
            occurred=incident.created_at.strftime("%Y-%m-%d %H:%M:%S") if incident.created_at else datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            resolved_by="AI Engine",
            recovery_time=recovery_time or "N/A"
        )
        
        # Save to SQLite repository
        repo.create(memory_entry)
        
        # Sync lifecycle state "Created" to Hindsight
        adapter = HindsightAdapter(api_key=settings.HINDSIGHT_API_KEY)
        tags_list = tags if tags is not None else []
        cls.sync_to_hindsight(
            adapter=adapter,
            memory_entry=memory_entry,
            state="Created",
            tags=tags_list,
            severity=incident.severity,
            env=incident.environment,
            service=incident.service_name
        )
        
        return memory_entry

    @classmethod
    def update_resolved_memory(
        cls, 
        db: Session, 
        incident: Incident, 
        notes: str, 
        lessons_learned: str,
        tags: str = ""
    ) -> MemoryEntry:
        """Updates and transition memory to 'Resolved' or 'Verified' state when user finishes incident review."""
        repo = MemoryRepository(db)
        memory_entry = repo.get_by_incident_id(incident.id)
        
        adapter = HindsightAdapter(api_key=settings.HINDSIGHT_API_KEY)
        tags_list = tags.split(",") if tags else []
        
        # Determine status transition state
        # If incident has quality notes, it's marked as 'Verified', otherwise 'Resolved'
        target_state = "Verified" if len(lessons_learned.strip()) > 30 else "Resolved"

        if not memory_entry:
            # Create a fallback record
            logger.info(f"MemoryLifecycle: No initial memory found for '{incident.id}'. Building resolved memory.")
            memory_entry = MemoryEntry(
                id=f"MEM-{uuid.uuid4().hex[:8].upper()}",
                incident_id=incident.id,
                similarity=100.0,
                previous_root_cause=incident.analysis.root_cause["primary_cause"] if incident.analysis else incident.title,
                previous_resolution=notes,
                lessons_learned=lessons_learned,
                occurred=incident.created_at.strftime("%Y-%m-%d %H:%M:%S") if incident.created_at else datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                resolved_by="SRE Engineer",
                recovery_time="N/A"
            )
            repo.create(memory_entry)
        else:
            logger.info(f"MemoryLifecycle: Transitioning memory for incident '{incident.id}' to '{target_state}'...")
            memory_entry.previous_resolution = notes
            memory_entry.lessons_learned = lessons_learned
            memory_entry.resolved_by = "SRE Engineer"
            db.add(memory_entry)
            db.commit()
            db.refresh(memory_entry)

        # Sync update to Hindsight
        cls.sync_to_hindsight(
            adapter=adapter,
            memory_entry=memory_entry,
            state=target_state,
            tags=tags_list,
            severity=incident.severity,
            env=incident.environment,
            service=incident.service_name
        )
        
        return memory_entry

