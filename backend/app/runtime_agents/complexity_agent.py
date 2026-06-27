import re
from typing import Dict, Any

class ComplexityAgent:
    """Specialized runtime agent to evaluate incident logs and environment inputs for complexity metrics."""
    
    @classmethod
    def analyze(
        cls,
        title: str,
        logs: str,
        service: str,
        severity: str,
        environment: str
    ) -> Dict[str, Any]:
        # Starting base score
        score = 15.0
        
        # 1. Log size and line parameters
        log_len = len(logs) if logs else 0
        log_lines = len(logs.splitlines()) if logs else 0
        
        if log_len > 3000:
            score += 15.0
        elif log_len > 1000:
            score += 10.0
        elif log_len > 200:
            score += 5.0
            
        if log_lines > 40:
            score += 10.0
        elif log_lines > 15:
            score += 5.0

        # 2. Stacktrace depth and exception analysis
        stacktrace_lines = 0
        exceptions_count = 0
        if logs:
            logs_lower = logs.lower()
            stacktrace_lines = len(re.findall(r"(\bat\b|traceback|stacktrace)", logs_lower))
            exceptions_count = len(re.findall(r"(exception|error|fatal|fail)", logs_lower))
            
        if stacktrace_lines > 5:
            score += 15.0
        elif stacktrace_lines > 0:
            score += 8.0
            
        if exceptions_count > 3:
            score += 10.0
        elif exceptions_count > 0:
            score += 5.0

        # 3. Environment matching (Production incidents are higher priority/complexity)
        if str(environment).lower() in ["prod", "production"]:
            score += 10.0
            
        # 4. Severity matching
        if str(severity).lower() in ["critical", "fatal"]:
            score += 15.0
        elif str(severity).lower() in ["high", "major"]:
            score += 10.0
            
        # Bound final score to [0, 100]
        score = min(max(score, 5.0), 100.0)
        
        # Determine Complexity Level
        if score < 30.0:
            level = "Low"
        elif score < 60.0:
            level = "Medium"
        elif score < 85.0:
            level = "High"
        else:
            level = "Critical"
            
        return {
            "complexity_score": score,
            "complexity_level": level,
            "metadata": {
                "log_size": log_len,
                "log_lines": log_lines,
                "stacktrace_depth": stacktrace_lines,
                "exceptions_count": exceptions_count
            }
        }
