from typing import Dict, Any, List
from app.providers.base_provider import BaseProvider
from app.core.logger import logger

class MockProvider(BaseProvider):
    """Concrete provider returning mock AI diagnostics corresponding to known signatures."""

    def analyze_incident(
        self,
        title: str,
        service: str,
        environment: str,
        severity: str,
        tags: List[str],
        logs: str
    ) -> Dict[str, Any]:
        logger.info("MockProvider: Ingesting incident log patterns...")
        lowered_logs = logs.lower() if logs else ""
        title_lower = title.lower() if title else ""
        
        # 1. Database Pool Exhaustion Match
        if "pool" in lowered_logs or "connection" in lowered_logs or "pg-pool" in lowered_logs:
            return {
                "root_cause": {
                    "primary_cause": "PostgreSQL Connection Pool Exhaustion due to Missing Client Close Blocks",
                    "explanation": f"A recent deployment in service '{service or 'billing-service'}' leaks connection client slots. Loops fetching resources from pg-pool max out at 100/100, rejecting new requests."
                },
                "confidence": 94.0,
                "resolution": {
                    "steps": [
                        "Restart billing-service pods to force release active open connection limits.",
                        "Add a connection pool client release proxy (PgBouncer) between services.",
                        "Refactor billing.ts payment loop to utilize 'finally' block client releases."
                    ],
                    "estimated_resolution_time": "8 mins"
                },
                "prevention": {
                    "best_practices": ["Always dispose DB connections inside standard try-finally blocks."],
                    "infrastructure_improvements": ["Deploy PgBouncer sidecars inside container pods."],
                    "monitoring_suggestions": ["Configure alarms triggering if active connection ratios breach 85%."],
                    "code_improvements": ["Lint rules verifying client release parameters call execution."]
                },
                "explainability": {
                    "why_reasons": [
                        "94% similarity with Historical Incident #INC-3937 (Payment gateway drift).",
                        "Exact signature match with PostgreSQL error block: FATAL: remaining connection slots."
                    ],
                    "evidence": [
                        {"source": "Stack Trace", "score": 98},
                        {"source": "Historical Memory", "score": 94},
                        {"source": "Runtime Metrics", "score": 91},
                        {"source": "Infrastructure Context", "score": 89}
                    ]
                }
            }
            
        # 2. Redis OOM Match
        elif "oom" in lowered_logs or "redis" in lowered_logs or "maxmemory" in lowered_logs:
            return {
                "root_cause": {
                    "primary_cause": "Redis Cluster Out-Of-Memory Eviction Limit Reached",
                    "explanation": "Redis memory utilization has topped 100%. Because the eviction policy settings are set to 'noeviction', the cache nodes reject write commands."
                },
                "confidence": 92.0,
                "resolution": {
                    "steps": [
                        "Execute dynamic config command: CONFIG SET maxmemory-policy volatile-lru.",
                        "Run manual cache garbage collection to release stale session tokens."
                    ],
                    "estimated_resolution_time": "5 mins"
                },
                "prevention": {
                    "best_practices": ["Enforce volatile-lru policy on caching containers."],
                    "infrastructure_improvements": ["Configure AWS ElastiCache cluster size autoscaling policies."],
                    "monitoring_suggestions": ["Monitor memory utilization percentages on Redis clusters."],
                    "code_improvements": ["Set strict session cache TTL expiry flags on all token transactions."]
                },
                "explainability": {
                    "why_reasons": ["92% similarity match with Incident #INC-3941 (Redis Out-of-Memory warning)."],
                    "evidence": [
                        {"source": "Stack Trace", "score": 96},
                        {"source": "Historical Memory", "score": 92},
                        {"source": "Runtime Metrics", "score": 94},
                        {"source": "Infrastructure Context", "score": 85}
                    ]
                }
            }
            
        # 3. K8s Pod Crash Match
        elif "oomkilled" in lowered_logs or "crashloopbackoff" in lowered_logs or "heap out of memory" in lowered_logs:
            return {
                "root_cause": {
                    "primary_cause": "Node.js Heap Out-of-Memory (OOM) inside Kubernetes Pod limits",
                    "explanation": f"The process in service '{service or 'notification-broker'}' crashed with exit code 137 because heap memory size reached container RAM limits (512MB)."
                },
                "confidence": 89.0,
                "resolution": {
                    "steps": ["Edit values.yaml deployment files to increase memory limits to 1024MB."],
                    "estimated_resolution_time": "6 mins"
                },
                "prevention": {
                    "best_practices": ["Avoid keeping massive database arrays in memory; always stream data blocks."],
                    "infrastructure_improvements": ["Scale notification-broker memory limits inside Helm templates."],
                    "monitoring_suggestions": ["Alarms on pod crash restarts exceeding 2 in a 10-minute interval."],
                    "code_improvements": ["Replace raw array pushes with stream pipelines."]
                },
                "explainability": {
                    "why_reasons": ["89% similarity matching Incident #INC-3935."],
                    "evidence": [
                        {"source": "Stack Trace", "score": 94},
                        {"source": "Historical Memory", "score": 89},
                        {"source": "Runtime Metrics", "score": 87},
                        {"source": "Infrastructure Context", "score": 92}
                    ]
                }
            }
            
        # 4. API 500 Null Reference Match
        elif "cannot read properties of null" in lowered_logs or "typeof null" in lowered_logs or "auth.ts" in lowered_logs:
            return {
                "root_cause": {
                    "primary_cause": "Null Pointer Reference in identity-auth Session verification middleware",
                    "explanation": "Express session routing crashed because request profiles verify properties (e.g. email) on null objects."
                },
                "confidence": 91.0,
                "resolution": {
                    "steps": ["Deploy null checks in auth.ts:114 to prevent reading property of undefined."],
                    "estimated_resolution_time": "4 mins"
                },
                "prevention": {
                    "best_practices": ["Enforce optional chaining (user?.email) across all user reference objects."],
                    "infrastructure_improvements": ["Configure api-gateway token filters to check for null email signatures."],
                    "monitoring_suggestions": ["Configure spikes monitoring for route controller type-errors."],
                    "code_improvements": ["Strict null checking enabled inside tsconfig settings."]
                },
                "explainability": {
                    "why_reasons": ["91% matching Incident #INC-3940."],
                    "evidence": [
                        {"source": "Stack Trace", "score": 98},
                        {"source": "Historical Memory", "score": 91},
                        {"source": "Runtime Metrics", "score": 86},
                        {"source": "Infrastructure Context", "score": 88}
                    ]
                }
            }
            
        # 5. Stripe Clock drift Match
        elif "stripe-signature" in lowered_logs or "signature validation failed" in lowered_logs:
            return {
                "root_cause": {
                    "primary_cause": "Stripe Webhook Signature Expiry due to system clock drift",
                    "explanation": "Stripe validation fails because host NTP clock drifted by over 5 minutes relative to Stripe timestamp headers."
                },
                "confidence": 88.0,
                "resolution": {
                    "steps": ["Force container time sync daemon: chronyd -q 'pool pool.ntp.org iburst'."],
                    "estimated_resolution_time": "3 mins"
                },
                "prevention": {
                    "best_practices": ["Always sync server clock daemons utilizing reliable NTP networks."],
                    "infrastructure_improvements": ["Add host node time checks inside health check probes."],
                    "monitoring_suggestions": ["Alarms on system time offsets compared to external clock networks."],
                    "code_improvements": ["Update stripe validation configurations to support buffer tolerances."]
                },
                "explainability": {
                    "why_reasons": ["88% similarity match with Incident #INC-3939."],
                    "evidence": [
                        {"source": "Stack Trace", "score": 85},
                        {"source": "Historical Memory", "score": 88},
                        {"source": "Runtime Metrics", "score": 92},
                        {"source": "Infrastructure Context", "score": 90}
                    ]
                }
            }
            
        # 6. Fallback generic case
        hash_val = len(title + logs) % 5
        confidence = 85.0 + (hash_val % 10)
        models = ["Gemini 1.5 Pro", "Claude 3.5 Sonnet", "GPT-4o", "Gemini 1.5 Flash"]
        modelName = models[hash_val % 4]
        
        return {
            "root_cause": {
                "primary_cause": f"Uncategorized Outage in service '{service or 'web-gateway'}'",
                "explanation": f"An incident titled '{title or 'System Anomaly'}' was analyzed. RootCause logs parsing isolated unusual behavior inside the service execution loop."
            },
            "confidence": confidence,
            "resolution": {
                "steps": [
                    f"Inspect execution logs of '{service or 'service'}' container pools immediately.",
                    "Roll back the latest production environment configurations or deployments.",
                    "Trigger cluster diagnostic checkups to examine memory leaks."
                ],
                "estimated_resolution_time": "12 mins"
            },
            "prevention": {
                "best_practices": ["Provide standardized structured logging (JSON format) for all applications."],
                "infrastructure_improvements": ["Deploy memory auto-dump listeners to gather core dumps on runtime exits."],
                "monitoring_suggestions": ["Increase metric collection intervals on CPU and RAM from 60s to 15s."],
                "code_improvements": ["Add top-level try-catch block middleware to output clean stack traces."]
            },
            "explainability": {
                "why_reasons": [
                    f"Analysis models detected anomalies matching service tags: [{', '.join(tags or ['general'])}].",
                    f"Selected {modelName} to compute semantic similarity vector patterns against Hindsight logs."
                ],
                "evidence": [
                    {"source": "Stack Trace", "score": 75 if logs else 10},
                    {"source": "Historical Memory", "score": 62},
                    {"source": "Runtime Metrics", "score": 70},
                    {"source": "Infrastructure Context", "score": 88}
                ]
            }
        }
