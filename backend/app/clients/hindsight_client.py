import time
import httpx
from typing import Dict, Any, List, Optional
from app.core.logger import logger
from app.core.exceptions import AdapterError

class HindsightClientError(AdapterError):
    """Exception raised for direct failures inside Hindsight client transport."""
    def __init__(self, message: str):
        super().__init__(service_name="Hindsight", message=message)

class HindsightClient:
    """Production-grade client managing REST/HTTP transport communications with Hindsight."""
    
    def __init__(self, api_key: str, base_url: str = "https://api.hindsight.ai/v1", timeout_sec: float = 5.0, max_retries: int = 3):
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout_sec
        self.max_retries = max_retries
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

    def _execute_request(self, method: str, path: str, json_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Executes HTTP requests with retries, timeout constraints, and backoffs."""
        url = f"{self.base_url}{path}"
        delay = 0.5  # initial sleep backoff delay
        
        for attempt in range(1, self.max_retries + 1):
            try:
                logger.info(f"HindsightClient: Executing request {method} {path} (Attempt {attempt}/{self.max_retries})")
                
                with httpx.Client(timeout=self.timeout) as client:
                    if method.upper() == "POST":
                        resp = client.post(url, json=json_data, headers=self.headers)
                    elif method.upper() == "PATCH":
                        resp = client.patch(url, json=json_data, headers=self.headers)
                    elif method.upper() == "GET":
                        resp = client.get(url, headers=self.headers)
                    else:
                        raise HindsightClientError(f"Unsupported HTTP method: {method}")
                
                # Check Auth / Rate Limiting / Success
                if resp.status_code == 401:
                    logger.error("HindsightClient: Authentication failed (401 Unauthorized)")
                    raise HindsightClientError("Authentication failed: Invalid Hindsight API Key.")
                
                if resp.status_code == 429:
                    logger.warning(f"HindsightClient: Rate limited (429 Too Many Requests). Retrying in {delay}s...")
                    time.sleep(delay)
                    delay *= 2
                    continue
                
                resp.raise_for_status()
                return resp.json()
                
            except httpx.TimeoutException as e:
                logger.warning(f"HindsightClient: Request timed out (Attempt {attempt}/{self.max_retries}). Retrying in {delay}s...")
                if attempt == self.max_retries:
                    raise HindsightClientError(f"Connection timed out: {str(e)}")
                time.sleep(delay)
                delay *= 2
                
            except httpx.HTTPStatusError as e:
                logger.error(f"HindsightClient: HTTP error occurred: {str(e)}")
                raise HindsightClientError(f"HTTP error status {e.response.status_code}: {e.response.text}")
                
            except httpx.RequestError as e:
                logger.warning(f"HindsightClient: Request error: {str(e)} (Attempt {attempt}/{self.max_retries}). Retrying in {delay}s...")
                if attempt == self.max_retries:
                    raise HindsightClientError(f"Failed to connect to Hindsight service: {str(e)}")
                time.sleep(delay)
                delay *= 2
                
        raise HindsightClientError("Failed to receive a response after maximum retries.")

    def search(self, query: str, limit: int = 3) -> List[Dict[str, Any]]:
        """Queries Hindsight memory endpoints for similar incidents."""
        payload = {"query": query, "limit": limit}
        response = self._execute_request("POST", "/search", payload)
        
        # Parse output safely and return list
        if "results" in response:
            return response["results"]
        return []

    def save(self, memory_data: Dict[str, Any]) -> Dict[str, Any]:
        """Indexes new SRE incident diagnostic resolutions in Hindsight."""
        return self._execute_request("POST", "/memories", memory_data)

    def update(self, memory_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Updates metadata configurations of an indexed incident memory."""
        return self._execute_request("PATCH", f"/memories/{memory_id}", updates)
