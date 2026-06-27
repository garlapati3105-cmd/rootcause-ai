from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.models import Incident

class IncidentRepository:
    """Repository class encapsulating all SQL database queries for Incidents."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, incident_id: str) -> Optional[Incident]:
        """Fetches a single incident matching the ID, including related relationships."""
        statement = select(Incident).where(Incident.id == incident_id)
        return self.db.execute(statement).scalar_one_or_none()

    def get_all(self) -> List[Incident]:
        """Fetches all incident records from the database ordered by creation date."""
        statement = select(Incident).order_by(Incident.created_at.desc())
        return list(self.db.execute(statement).scalars().all())

    def create(self, incident: Incident) -> Incident:
        """Saves a new incident record in the database."""
        self.db.add(incident)
        self.db.commit()
        self.db.refresh(incident)
        return incident

    def update(self, incident: Incident) -> Incident:
        """Persists updates to an existing incident record."""
        self.db.add(incident)
        self.db.commit()
        self.db.refresh(incident)
        return incident

    def delete(self, incident: Incident) -> bool:
        """Deletes an incident record from the database."""
        self.db.delete(incident)
        self.db.commit()
        return True
