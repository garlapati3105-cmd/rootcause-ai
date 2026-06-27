from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.models import AITraceLog

class AITraceRepository:
    """Repository class encapsulating SQL database queries for AITraceLogs."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, trace_id: str) -> Optional[AITraceLog]:
        statement = select(AITraceLog).where(AITraceLog.id == trace_id)
        return self.db.execute(statement).scalar_one_or_none()

    def get_by_request_id(self, request_id: str) -> List[AITraceLog]:
        statement = select(AITraceLog).where(AITraceLog.request_id == request_id)
        return list(self.db.execute(statement).scalars().all())

    def create(self, trace_log: AITraceLog) -> AITraceLog:
        self.db.add(trace_log)
        self.db.commit()
        self.db.refresh(trace_log)
        return trace_log
