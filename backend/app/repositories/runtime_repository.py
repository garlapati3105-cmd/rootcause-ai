from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.models import RuntimeLog

class RuntimeRepository:
    """Repository class encapsulating SQL database queries for RuntimeLogs."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_incident_id(self, incident_id: str) -> Optional[RuntimeLog]:
        """Fetches runtime details related to a specific incident ID."""
        statement = select(RuntimeLog).where(RuntimeLog.incident_id == incident_id)
        return self.db.execute(statement).scalar_one_or_none()

    def get_all(self) -> List[RuntimeLog]:
        """Fetches all runtime logs."""
        statement = select(RuntimeLog)
        return list(self.db.execute(statement).scalars().all())

    def create(self, runtime_log: RuntimeLog) -> RuntimeLog:
        """Saves a new runtime telemetry log in the database."""
        self.db.add(runtime_log)
        self.db.commit()
        self.db.refresh(runtime_log)
        return runtime_log
