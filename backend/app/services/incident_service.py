import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.repositories.incident_repository import IncidentRepository
from app.database.models import Incident
from app.schemas.incident import IncidentCreate, IncidentUpdate
from app.core.exceptions import IncidentNotFoundError

class IncidentService:
    """Service layer coordinating CRUD logic for incident entities."""

    def __init__(self, db: Session):
        self.repo = IncidentRepository(db)

    def get_incident_by_id(self, incident_id: str) -> Incident:
        """Retrieves an incident by its ID, raises IncidentNotFoundError if missing."""
        incident = self.repo.get_by_id(incident_id)
        if not incident:
            raise IncidentNotFoundError(incident_id)
        return incident

    def get_all_incidents(self) -> List[Incident]:
        """Retrieves all incidents sorted by creation date."""
        return self.repo.get_all()

    def create_incident(self, schema: IncidentCreate) -> Incident:
        """Instantiates and saves a new Incident entity."""
        incident_id = f"INC-{uuid.uuid4().hex[:4].upper()}"
        
        # Determine standard status
        incident = Incident(
            id=incident_id,
            title=schema.title,
            service_name=schema.service_name,
            environment=schema.environment,
            severity=schema.severity,
            raw_log=schema.raw_log,
            status="open"
        )
        return self.repo.create(incident)

    def update_incident(self, incident_id: str, schema: IncidentUpdate) -> Incident:
        """Applies patch parameters to an existing Incident entity."""
        incident = self.get_incident_by_id(incident_id)
        
        update_data = schema.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(incident, key, value)
            
        return self.repo.update(incident)

    def delete_incident(self, incident_id: str) -> bool:
        """Removes an Incident entity."""
        incident = self.get_incident_by_id(incident_id)
        return self.repo.delete(incident)
