from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel
from datetime import datetime, timezone

T = TypeVar("T")

class ResponseMetadata(BaseModel):
    request_id: str
    execution_time_ms: int
    timestamp: str
    api_version: str

class APIResponse(BaseModel, Generic[T]):
    """Standardized top-level API envelope matching frontend requirements."""
    success: bool
    message: str
    data: Optional[T] = None
    metadata: ResponseMetadata

    @classmethod
    def make_success(
        cls,
        data: T,
        message: str,
        request_id: str,
        execution_time_ms: int,
        api_version: str = "1.0.0"
    ):
        """Constructs a standard successful response envelope."""
        return cls(
            success=True,
            message=message,
            data=data,
            metadata=ResponseMetadata(
                request_id=request_id,
                execution_time_ms=execution_time_ms,
                timestamp=datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                api_version=api_version
            )
        )
