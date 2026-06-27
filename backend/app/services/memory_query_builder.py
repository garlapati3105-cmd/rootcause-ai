import re
from typing import List, Optional

class MemoryQueryBuilder:
    """Service to construct optimized search queries for Hindsight based on incident data."""
    
    # Common SRE incident keywords to extract
    CRITICAL_KEYWORDS = [
        "oom", "out of memory", "eviction", "overload",
        "connection refused", "timeout", "socket", "pool", "exhaust",
        "dns", "resolution failed", "disk full", "permission denied",
        "segmentation fault", "null pointer", "deadlock", "postgres",
        "redis", "database", "gateway", "auth", "billing", "cache"
    ]

    @classmethod
    def build_query(
        cls, 
        title: str, 
        logs: str, 
        service: str, 
        environment: str, 
        severity: str, 
        tags: List[str]
    ) -> str:
        """Parses incident details and forms a focused semantic query for database lookup."""
        query_parts = []
        
        # 1. Add service and severity context
        if service and service.lower() != "unknown":
            query_parts.append(f"service:{service}")
        if environment:
            query_parts.append(f"env:{environment}")
        if severity:
            query_parts.append(f"severity:{severity}")
            
        # 2. Add explicit tags
        if tags:
            query_parts.extend([f"tag:{tag}" for tag in tags if tag])
            
        # 3. Add incident title keywords
        if title:
            query_parts.append(title)
            
        # 4. Extract error keywords from logs
        detected_keywords = []
        logs_lower = logs.lower() if logs else ""
        
        for kw in cls.CRITICAL_KEYWORDS:
            if kw in logs_lower:
                detected_keywords.append(kw)
                
        if detected_keywords:
            query_parts.append("keywords: " + ", ".join(detected_keywords[:5]))
            
        # 5. Extract class names, exception classes or file paths from logs (stack traces)
        # e.g., "Exception at src/index.ts:24" or "java.lang.NullPointerException"
        stack_matches = re.findall(r"([a-zA-Z0-9_\-\.]+Exception|[a-zA-Z0-9_\-\.]+\.py|[a-zA-Z0-9_\-\.]+\.ts|[a-zA-Z0-9_\-\.]+\.go)", logs_lower)
        if stack_matches:
            # unique files/exception classes
            unique_matches = list(dict.fromkeys(stack_matches))
            query_parts.append("errors: " + ", ".join(unique_matches[:3]))

        # Combine parts into a single string
        final_query = " | ".join(query_parts)
        return final_query
