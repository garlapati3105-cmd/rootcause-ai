import datetime
from typing import List

def parse_tags_string(tags_str: str) -> List[str]:
    """Splits a comma-separated tag string into a clean list of tags."""
    if not tags_str:
        return []
    return [tag.strip() for tag in tags_str.split(",") if tag.strip()]

def get_current_utc_timestamp() -> str:
    """Returns the current UTC ISO timestamp string."""
    return datetime.datetime.utcnow().isoformat() + "Z"

def format_duration(seconds: float) -> str:
    """Converts execution duration in seconds to a human-readable string."""
    if seconds < 1.0:
        return f"{int(seconds * 1000)}ms"
    return f"{seconds:.2f}s"
