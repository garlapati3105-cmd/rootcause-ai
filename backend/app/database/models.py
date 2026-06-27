import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey, JSON, Integer, Boolean
from sqlalchemy.orm import relationship
from app.database.database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    service_name = Column(String, nullable=False)
    environment = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    raw_log = Column(Text, nullable=False)
    status = Column(String, default="open", index=True)
    created_at = Column(DateTime, default=datetime.datetime.now(datetime.timezone.utc))

    # Relationships
    analysis = relationship("AnalysisResult", back_populates="incident", uselist=False, cascade="all, delete-orphan")
    runtime_log = relationship("RuntimeLog", back_populates="incident", uselist=False, cascade="all, delete-orphan")
    memory_entry = relationship("MemoryEntry", back_populates="incident", uselist=False, cascade="all, delete-orphan")


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(String, primary_key=True, index=True)
    incident_id = Column(String, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    root_cause = Column(JSON, nullable=False)  # Stores dict: {"primary_cause": "...", "explanation": "..."}
    confidence = Column(Float, nullable=False)
    resolution = Column(JSON, nullable=False)  # Stores dict/list: {"steps": [...], "estimated_resolution_time": "..."}
    prevention = Column(JSON, nullable=False)  # Stores dict: {"best_practices": [...], "infrastructure_improvements": [...], ...}
    explainability = Column(JSON, nullable=True) # Stores dict: {"why_reasons": [...], "evidence": [...]}
    analyzed_at = Column(DateTime, default=datetime.datetime.now(datetime.timezone.utc))

    incident = relationship("Incident", back_populates="analysis")


class RuntimeLog(Base):
    __tablename__ = "runtime_logs"

    id = Column(String, primary_key=True, index=True)
    incident_id = Column(String, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    selected_model = Column(String, nullable=False)
    routing_reason = Column(Text, nullable=False)
    latency = Column(String, nullable=False)
    estimated_cost = Column(String, nullable=False)
    tokens = Column(String, nullable=False)
    execution_time = Column(String, nullable=False)
    budget_status = Column(String, nullable=True)

    incident = relationship("Incident", back_populates="runtime_log")


class MemoryEntry(Base):
    __tablename__ = "memory_entries"

    id = Column(String, primary_key=True, index=True)
    incident_id = Column(String, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    similarity = Column(Float, nullable=False)
    previous_root_cause = Column(Text, nullable=False)
    previous_resolution = Column(Text, nullable=False)
    lessons_learned = Column(Text, nullable=False)
    occurred = Column(String, nullable=True)
    resolved_by = Column(String, nullable=True)
    recovery_time = Column(String, nullable=True)

    incident = relationship("Incident", back_populates="memory_entry")


class AITraceLog(Base):
    __tablename__ = "ai_trace_logs"

    id = Column(String, primary_key=True, index=True)
    request_id = Column(String, nullable=True)
    incident_id = Column(String, ForeignKey("incidents.id", ondelete="SET NULL"), nullable=True)
    provider = Column(String, nullable=False)
    model = Column(String, nullable=False)
    prompt_version = Column(String, nullable=False)
    prompt_tokens = Column(Integer, default=0)
    completion_tokens = Column(Integer, default=0)
    total_tokens = Column(Integer, default=0)
    execution_time_ms = Column(Integer, default=0)
    estimated_cost = Column(String, nullable=False)
    success = Column(Boolean, default=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    incident = relationship("Incident")

