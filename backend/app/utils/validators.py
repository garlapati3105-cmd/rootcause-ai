from typing import List

VALID_SEVERITIES = {"critical", "high", "medium", "low"}

def validate_severity(severity: str) -> bool:
    """Verifies if the severity string matches the standard system tiers."""
    return severity.lower() in VALID_SEVERITIES

def clean_log_payload(logs: str) -> str:
    """Truncates log files if they exceed max safety limits for AI providers."""
    max_chars = 100000
    if not logs:
        return ""
    if len(logs) > max_chars:
        return logs[:max_chars] + "\n... [TRUNCATED DUE TO SIZE LIMITS]"
    return logs
