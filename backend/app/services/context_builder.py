import re
from typing import Dict, Any, List

class ContextBuilder:
    """Preprocesses and optimizes raw incident logs to produce a concise, SRE-focused context for AI analysis."""

    @staticmethod
    def build_context(
        title: str,
        service: str,
        environment: str,
        severity: str,
        tags: List[str],
        raw_logs: str,
        max_log_lines: int = 50,
        max_chars: int = 4000
    ) -> Dict[str, Any]:
        """
        Cleans logs, extracts core highlights, and constructs a structured incident payload for the prompt template.
        """
        if not raw_logs:
            return {
                "title": title,
                "service": service,
                "environment": environment,
                "severity": severity,
                "tags": ", ".join(tags) if tags else "",
                "logs": "[No logs provided]",
                "detected_keywords": []
            }

        # 1. Split logs into lines and normalize whitespace
        lines = [line.strip() for line in raw_logs.splitlines() if line.strip()]

        # 2. De-duplicate consecutive log lines (e.g., repeating connection pool timeouts)
        unique_lines = []
        for line in lines:
            if not unique_lines or line != unique_lines[-1]:
                unique_lines.append(line)

        # 3. Scan lines for critical indicators & prioritize them
        critical_patterns = re.compile(
            r"(error|fatal|fail|exception|crash|timeout|oom|leak|refused|cannot read|null pointer)",
            re.IGNORECASE
        )
        
        priority_lines = []
        context_lines = []
        
        for line in unique_lines:
            if critical_patterns.search(line) or "at " in line:
                priority_lines.append(line)
            else:
                context_lines.append(line)

        # Build optimized log summary
        if len(unique_lines) <= max_log_lines:
            final_lines = unique_lines
        else:
            # Mix priority and surrounding context
            # Keep first few lines, middle priority lines, and last few lines
            head_count = 5
            tail_count = 15
            
            head_lines = unique_lines[:head_count]
            tail_lines = unique_lines[-tail_count:]
            
            middle_lines = unique_lines[head_count:-tail_count]
            middle_priority = [l for l in middle_lines if critical_patterns.search(l) or "at " in l]
            
            # Combine without duplicates
            final_lines = []
            seen = set()
            for line in head_lines + middle_priority + tail_lines:
                if line not in seen:
                    final_lines.append(line)
                    seen.add(line)
            
            if len(final_lines) > max_log_lines:
                final_lines = final_lines[:max_log_lines-1] + ["... [truncated log lines for optimization] ..."]

        optimized_logs = "\n".join(final_lines)

        # 4. Enforce character limits
        if len(optimized_logs) > max_chars:
            optimized_logs = optimized_logs[:max_chars] + "\n... [truncated log content due to size constraints] ..."

        # 5. Extract keywords
        infrastructure_keywords = []
        log_lower = raw_logs.lower()
        if "pool" in log_lower or "connection" in log_lower:
            infrastructure_keywords.append("Database Connection Pool")
        if "redis" in log_lower:
            infrastructure_keywords.append("Redis Cache")
        if "oom" in log_lower or "out of memory" in log_lower:
            infrastructure_keywords.append("OOM/OutOfMemory")
        if "socket" in log_lower or "dns" in log_lower:
            infrastructure_keywords.append("Network Socket/DNS")
        if "disk" in log_lower or "space" in log_lower:
            infrastructure_keywords.append("Disk Capacity")

        return {
            "title": title,
            "service": service,
            "environment": environment,
            "severity": severity,
            "tags": ", ".join(tags) if tags else "",
            "logs": optimized_logs,
            "detected_keywords": infrastructure_keywords
        }
