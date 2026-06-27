import pytest
import json
from unittest.mock import MagicMock, patch
from sqlalchemy.orm import Session
from datetime import datetime

import httpx
from app.core.exceptions import AdapterError
from app.database.models import Incident, MemoryEntry
from app.clients.hindsight_client import HindsightClient, HindsightClientError
from app.adapters.hindsight_adapter import HindsightAdapter
from app.services.memory_query_builder import MemoryQueryBuilder
from app.services.memory_deduplicator import MemoryDeduplicator
from app.services.memory_ranker import MemoryRanker
from app.services.memory_compressor import MemoryCompressor
from app.services.prompt_augmenter import PromptAugmenter
from app.services.memory_lifecycle import MemoryLifecycle
from app.services.memory_analytics import MemoryAnalytics
from app.services.memory_service import MemoryService
from app.tasks.memory_task import run_async_memory_index

# ----------------------------------------------------
# 1. Memory Query Builder Tests
# ----------------------------------------------------

def test_query_builder():
    title = "Billing Service Redis Out-Of-Memory Outage"
    logs = "2026-06-27T09:12:04Z [ERROR] redis connection timed out. Exception in thread CacheThread: redis.exceptions.ConnectionError at src/redis.py:44"
    tags = ["redis", "cache"]
    
    query = MemoryQueryBuilder.build_query(
        title=title,
        logs=logs,
        service="billing-service",
        environment="Prod",
        severity="critical",
        tags=tags
    )
    
    assert "service:billing-service" in query
    assert "env:Prod" in query
    assert "severity:critical" in query
    assert "tag:redis" in query
    assert "tag:cache" in query
    assert "oom" in query or "redis" in query or "timeout" in query
    assert "redis.py" in query

# ----------------------------------------------------
# 2. Memory Deduplicator Tests
# ----------------------------------------------------

def test_deduplicator():
    memories = [
        {"incident_id": "INC-1", "similarity": 0.82, "lessons_learned": ""},
        {"incident_id": "INC-1", "similarity": 0.94, "lessons_learned": "Avoid nesting try block"},
        {"incident_id": "INC-2", "similarity": 0.90, "lessons_learned": "Set pool size limits"}
    ]
    
    deduped = MemoryDeduplicator.deduplicate(memories)
    
    assert len(deduped) == 2
    # Should keep INC-1 with lessons learned and higher similarity
    inc_1_rec = [m for m in deduped if m["incident_id"] == "INC-1"][0]
    assert inc_1_rec["similarity"] == 0.94
    assert "try block" in inc_1_rec["lessons_learned"]

# ----------------------------------------------------
# 3. Memory Ranker Tests
# ----------------------------------------------------

def test_ranker():
    memories = [
        {
            "incident_id": "INC-1",
            "similarity": 0.88,
            "service_name": "billing-service",
            "environment": "Prod",
            "severity": "critical",
            "previous_resolution": "Fixed pg connection config.",
            "lessons_learned": "Wrap db calls.",
            "recovery_time": "12 mins",
            "occurred": "2026-06-25 09:00:00"
        },
        {
            "incident_id": "INC-2",
            "similarity": 0.95,
            "service_name": "unknown-service",
            "environment": "Staging",
            "severity": "low",
            "previous_resolution": "Restarted",
            "lessons_learned": "",
            "recovery_time": "90 mins",
            "occurred": "2026-06-01 09:00:00"
        }
    ]
    
    ranked = MemoryRanker.rank_memories(
        memories=memories,
        current_service="billing-service",
        current_environment="Prod",
        current_severity="critical"
    )
    
    assert len(ranked) == 2
    # INC-1 should score much higher than INC-2 because of service, environment, severity matches, success notes and recency
    assert ranked[0]["incident_id"] == "INC-1"
    assert ranked[0]["weighted_score"] > ranked[1]["weighted_score"]
    assert "Same service" in ranked[0]["matched_because"]
    assert ranked[0]["confidence"] in ["High", "Medium", "Low"]

# ----------------------------------------------------
# 4. Memory Compressor Tests
# ----------------------------------------------------

def test_compressor():
    memories = [{
        "incident_id": "INC-10",
        "previous_root_cause": "OOM eviction failure",
        "previous_resolution": "Switched volatile-lru",
        "lessons_learned": "Keep lru active",
        "recovery_time": "6 mins",
        "weighted_score": 92.5,
        "matched_because": "Same service match"
    }]
    
    compressed = MemoryCompressor.compress_memories(memories)
    
    assert "INC-10" in compressed
    assert "OOM eviction failure" in compressed
    assert "Switched volatile-lru" in compressed
    assert "92.5%" in compressed

# ----------------------------------------------------
# 5. Prompt Augmenter Tests
# ----------------------------------------------------

def test_prompt_augmenter():
    logs = "Log details error"
    memories_text = "Compressed memories metadata text"
    
    augmented = PromptAugmenter.augment_logs(logs, memories_text)
    
    assert "Log details error" in augmented
    assert "HISTORICAL CONTEXT" in augmented
    assert "Compressed memories metadata" in augmented

# ----------------------------------------------------
# 6. Hindsight Client HTTP Mock Tests
# ----------------------------------------------------

@patch("httpx.Client")
def test_client_search_success(mock_httpx):
    mock_client = MagicMock()
    mock_httpx.return_value.__enter__.return_value = mock_client
    
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {"results": [{"incident_id": "INC-1", "similarity": 0.9}]}
    mock_client.post.return_value = mock_resp
    
    client = HindsightClient(api_key="valid-key")
    res = client.search("query")
    
    assert len(res) == 1
    assert res[0]["incident_id"] == "INC-1"

@patch("httpx.Client")
def test_client_rate_limiting_retry(mock_httpx):
    mock_client = MagicMock()
    mock_httpx.return_value.__enter__.return_value = mock_client
    
    # First: 429
    # Second: 200 OK
    mock_resp_429 = MagicMock()
    mock_resp_429.status_code = 429
    
    mock_resp_200 = MagicMock()
    mock_resp_200.status_code = 200
    mock_resp_200.json.return_value = {"results": []}
    
    mock_client.post.side_effect = [mock_resp_429, mock_resp_200]
    
    with patch("time.sleep") as mock_sleep:
        client = HindsightClient(api_key="valid-key")
        res = client.search("query")
        
        assert res == []
        assert mock_client.post.call_count == 2
        mock_sleep.assert_called_once()

@patch("httpx.Client")
def test_client_unauthorized(mock_httpx):
    mock_client = MagicMock()
    mock_httpx.return_value.__enter__.return_value = mock_client
    
    mock_resp = MagicMock()
    mock_resp.status_code = 401
    mock_client.post.return_value = mock_resp
    
    client = HindsightClient(api_key="invalid-key")
    with pytest.raises(HindsightClientError, match="Authentication failed"):
        client.search("query")

# ----------------------------------------------------
# 7. Memory Service Pipeline & Fallback Tests
# ----------------------------------------------------

def test_service_pipeline_fallback():
    # Simulate adapter throwing HTTP or connection exception
    mock_adapter = MagicMock()
    mock_adapter.find_similar.side_effect = Exception("Hindsight Cloud Connection Refused")
    
    db_mock = MagicMock(spec=Session)
    service = MemoryService(db_mock)
    service.adapter = mock_adapter
    
    # Triggering the compatibility wrapper should NOT raise exceptions, but return gracefully
    fallback_res = service.get_similar_incident("logs error")
    
    assert fallback_res.similarIncidentFound is False
    assert fallback_res.incidentId is None
