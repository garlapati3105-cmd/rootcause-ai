from typing import List

class ConfidenceService:
    """Applies SRE rule-based heuristic updates to calibrate raw AI confidence values."""

    @staticmethod
    def calibrate_confidence(
        raw_confidence: float,
        logs: str,
        service_name: str,
        hindsight_matched: bool,
        keywords: List[str]
    ) -> float:
        """
        Heuristically adjusts and bounds confidence values based on evidence density and context quality.
        """
        confidence = raw_confidence
        logs_lower = logs.lower() if logs else ""

        # 1. Stack trace check (strong indicator of diagnostic precision)
        if "at " in logs or "stacktrace" in logs_lower or "exception" in logs_lower:
            confidence += 5.0
        
        # 2. Known infrastructure error keywords detected
        if keywords:
            confidence += 3.0 * min(len(keywords), 2)  # Up to +6.0
            
        # 3. Similar historical incident matched in memory (hindsight)
        if hindsight_matched:
            confidence += 5.0

        # 4. Penalty: Very short logs (< 50 characters) - indicates low telemetry data
        if not logs or len(logs.strip()) < 50:
            confidence -= 15.0

        # 5. Penalty: Missing or fallback service labels
        if not service_name or service_name.lower() in ["unknown", "generic", "default"]:
            confidence -= 5.0

        # 6. Penalty: Log contains no standard error markers
        if logs and not any(kw in logs_lower for kw in ["error", "fatal", "exception", "fail", "warn"]):
            confidence -= 10.0

        # Bound the result between 10.0% and 99.0%
        calibrated = max(10.0, min(99.0, confidence))
        return round(calibrated, 1)
