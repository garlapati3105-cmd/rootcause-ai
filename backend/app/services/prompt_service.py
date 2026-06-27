import os
import json
from typing import Dict

class PromptService:
    """Service to load and manage prompt templates dynamically from the files system."""

    def __init__(self, prompts_dir: str = None):
        if prompts_dir is None:
            prompts_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "prompts")
        self.prompts_dir = prompts_dir
        self.version = self._load_version()

    def _load_version(self) -> str:
        version_path = os.path.join(self.prompts_dir, "version.json")
        if os.path.exists(version_path):
            try:
                with open(version_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return data.get("version", "1.0.0")
            except Exception:
                return "1.0.0"
        return "1.0.0"

    def get_prompt(self, name: str) -> str:
        """Loads prompt text from file."""
        file_path = os.path.join(self.prompts_dir, f"{name}.txt")
        if not os.path.exists(file_path):
            file_path_json = os.path.join(self.prompts_dir, f"{name}.json")
            if os.path.exists(file_path_json):
                file_path = file_path_json
            else:
                raise FileNotFoundError(f"Prompt file not found: {file_path}")
        
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read().strip()

    def get_all_prompts(self) -> Dict[str, str]:
        """Convenience method to return all structured prompts and model details."""
        return {
            "system_prompt": self.get_prompt("system_prompt"),
            "analysis_prompt": self.get_prompt("analysis_prompt"),
            "json_schema": self.get_prompt("json_schema"),
            "version": self.version
        }
