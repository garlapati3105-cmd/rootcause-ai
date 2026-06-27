from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.models import MemoryEntry

class MemoryRepository:
    """Repository class encapsulating SQL database queries for Hindsight Memory entries."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_incident_id(self, incident_id: str) -> Optional[MemoryEntry]:
        """Fetches memory metrics associated with a specific incident ID."""
        statement = select(MemoryEntry).where(MemoryEntry.incident_id == incident_id)
        return self.db.execute(statement).scalar_one_or_none()

    def get_all(self) -> List[MemoryEntry]:
        """Fetches all memory timeline records."""
        statement = select(MemoryEntry).order_by(MemoryEntry.id.desc())
        return list(self.db.execute(statement).scalars().all())

    def create(self, memory_entry: MemoryEntry) -> MemoryEntry:
        """Saves a new hindsight memory record inside SQLite."""
        self.db.add(memory_entry)
        self.db.commit()
        self.db.refresh(memory_entry)
        return memory_entry
