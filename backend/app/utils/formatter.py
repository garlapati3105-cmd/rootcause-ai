import re

def clean_stack_trace(stack_trace: str) -> str:
    """Strips noisy logs lines and returns the core exception frames."""
    if not stack_trace:
        return ""
    lines = stack_trace.split("\n")
    cleaned_lines = []
    for line in lines:
        # Keep stack trace structure lines
        if "at " in line or "Error:" in line or "Exception" in line or "[ERROR]" in line:
            cleaned_lines.append(line.strip())
    return "\n".join(cleaned_lines)

def format_confidence_percent(score: float) -> str:
    """Converts a confidence decimal or float into a percentage representation."""
    if score <= 1.0:
        return f"{int(score * 100)}%"
    return f"{int(score)}%"
