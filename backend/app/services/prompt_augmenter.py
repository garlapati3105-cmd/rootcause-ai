from app.core.logger import logger

class PromptAugmenter:
    """Service to augment incident analysis prompts with compressed operational memories."""
    
    @classmethod
    def augment_logs(cls, raw_logs: str, compressed_memories: str) -> str:
        """Appends compressed historical incidents context onto raw log lines."""
        if not compressed_memories or "No relevant historical memory" in compressed_memories:
            logger.info("PromptAugmenter: No valid historical memory to append.")
            return raw_logs
            
        logger.info("PromptAugmenter: Augmenting logs with compressed memory context.")
        
        # Format a clean separation header for the SRE diagnostics model
        augmented = (
            f"{raw_logs}\n\n"
            f"==================================================\n"
            f"HISTORICAL CONTEXT & PREVIOUS RESOLUTIONS:\n"
            f"The following incidents occurred previously and are highly similar.\n"
            f"Use their resolutions and lessons to guide your analysis.\n"
            f"==================================================\n"
            f"{compressed_memories}\n"
        )
        return augmented
