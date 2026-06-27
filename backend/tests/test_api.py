import pytest
from fastapi.testclient import TestClient

def test_health_check(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_incidents_lifecycle(client: TestClient):
    # 1. Fetch empty list of incidents (in-memory DB is clean)
    response = client.get("/api/incidents")
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert len(res_json["data"]) == 0
    assert "metadata" in res_json
    assert res_json["metadata"]["request_id"] != "unknown"

    # 2. Create a new incident
    payload = {
        "title": "Database Connection Pool Exhaustion (PostgreSQL)",
        "service_name": "billing-service",
        "environment": "Production",
        "severity": "critical",
        "raw_log": "Failed to acquire client connection from pool. Timeout exceeded (10000ms)."
    }
    response = client.post("/api/incidents", json=payload)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    incident_data = res_json["data"]
    assert incident_data["title"] == payload["title"]
    assert incident_data["service_name"] == payload["service_name"]
    assert incident_data["status"] == "open"
    incident_id = incident_data["id"]

    # 3. Fetch list again, check count is 1
    response = client.get("/api/incidents")
    res_json = response.json()
    assert len(res_json["data"]) == 1
    assert res_json["data"][0]["id"] == incident_id

    # 4. Fetch details of single incident
    response = client.get(f"/api/incidents/{incident_id}")
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["data"]["id"] == incident_id

    # 5. Delete the incident
    response = client.delete(f"/api/incidents/{incident_id}")
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["data"] is True

    # 6. Fetch list again, count is 0
    response = client.get("/api/incidents")
    res_json = response.json()
    assert len(res_json["data"]) == 0

def test_analyze_and_save(client: TestClient):
    # 1. Create a baseline incident first
    payload = {
        "title": "Redis Cluster Out-Of-Memory Eviction Failure",
        "service_name": "cache-gateway",
        "environment": "Production",
        "severity": "high",
        "raw_log": "OOM command not allowed when used memory > 'maxmemory'."
    }
    response = client.post("/api/incidents", json=payload)
    incident_id = response.json()["data"]["id"]

    # 2. Trigger analysis
    form = {
        "title": payload["title"],
        "service_name": payload["service_name"],
        "environment": payload["environment"],
        "severity": payload["severity"],
        "selected_tags": ["redis", "cache"],
        "logs": payload["raw_log"]
    }
    response = client.post("/api/analyze", json=form)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert "rootCause" in res_json["data"]
    assert "runtime" in res_json["data"]
    assert "hindsight" in res_json["data"]
    
    # Verify camelCase structures returned match expectations
    assert "primaryCause" in res_json["data"]["rootCause"]
    assert "selectedModel" in res_json["data"]["runtime"]
    assert "similarIncidentFound" in res_json["data"]["hindsight"]

    # 3. Save resolution notes (simulating engineer committing the fix)
    save_req = {
        "incidentId": incident_id,
        "notes": "Configured volatile-lru eviction policy via CONFIG SET maxmemory-policy volatile-lru.",
        "lessonsLearned": "Always keep an eviction policy other than noeviction for session caching.",
        "tags": "redis, cache, config"
    }
    response = client.post("/api/save", json=save_req)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert res_json["data"] is True

    # 4. Check that incident status updated to resolved
    response = client.get(f"/api/incidents/{incident_id}")
    assert response.json()["data"]["status"] == "resolved"

def test_runtime_metrics(client: TestClient):
    response = client.get("/api/runtime")
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert "averageLatency" in res_json["data"]
    assert len(res_json["data"]["modelUsage"]) > 0

def test_memory_entries(client: TestClient):
    response = client.get("/api/memory")
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    # Should start empty for a clean DB
    assert isinstance(res_json["data"], list)
