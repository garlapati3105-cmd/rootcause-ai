import uuid
import datetime
from sqlalchemy.orm import Session
from app.database.database import engine, Base
from app.database.models import Incident, AnalysisResult, RuntimeLog, MemoryEntry
from app.core.logger import logger

# Make sure tables exist
Base.metadata.create_all(bind=engine)

SEED_INCIDENTS = [
    {
        "id": "INC-3942",
        "title": "Database Connection Pool Exhaustion (PostgreSQL)",
        "service_name": "billing-service",
        "environment": "Production",
        "severity": "critical",
        "raw_log": """2026-06-26T10:14:02.105Z [ERROR] [billing-service] Failed to acquire client connection from pool. Timeout exceeded (10000ms).
2026-06-26T10:14:02.106Z [WARN] [billing-service] Active connection count has peaked at 100/100 connections.
2026-06-26T10:14:12.112Z [ERROR] [billing-service] POST /v1/charges - 504 Gateway Timeout""",
        "status": "investigating",
        "analysis": {
            "root_cause": {
                "primary_cause": "PostgreSQL Connection Pool Exhaustion due to Missing Client Close Blocks",
                "explanation": "A recent deployment in the billing routes leaks PostgreSQL client connections. During payment retry loops, clients are successfully fetched from the connection pool but are not closed or returned, causing pool capacity to max out."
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
                "best_practices": [
                    "Always execute database client queries within safe try-finally wrappers.",
                    "Implement billing connection pooling health probes."
                ],
                "infrastructure_improvements": [
                    "Deploy PgBouncer as a sidecar proxy in Kubernetes specs."
                ],
                "monitoring_suggestions": [
                    "Add Datadog alarms for active connection ratios peaking over 85%."
                ],
                "code_improvements": [
                    "Enforce typescript eslint rules verifying client disposal pattern usage."
                ]
            },
            "explainability": {
                "why_reasons": [
                    "94% similarity with Historical Incident #INC-3937 (Payment gateway drift).",
                    "Exact signature match with PostgreSQL error block: FATAL: remaining connection slots."
                ],
                "evidence": [
                    {"source": "Stack Trace", "score": 98},
                    {"source": "Historical Memory", "score": 94}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Pro",
            "routing_reason": "High reasoning complexity. Involves database connection management state tracking.",
            "latency": "820ms",
            "estimated_cost": "$0.0018",
            "tokens": "4820",
            "execution_time": "1.4s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 94.0,
            "previous_root_cause": "PostgreSQL max connection limits peaked during a marketing billing campaign.",
            "previous_resolution": "Increased db-service config connection capacity and added PgBouncer proxy layer.",
            "lessons_learned": "Avoid nesting query executions without wrapping in a finally connection disposer block.",
            "occurred": "2026-06-25 06:49:12",
            "resolved_by": "SRE Autopilot",
            "recovery_time": "11 mins"
        }
    },
    {
        "id": "INC-3941",
        "title": "Redis Cluster Out-Of-Memory Eviction Failure",
        "service_name": "cache-gateway",
        "environment": "Production",
        "severity": "high",
        "raw_log": """2026-06-26T09:41:20.404Z [ERROR] Redis cluster port 6379: OOM command not allowed when used memory > 'maxmemory'.
2026-06-26T09:41:20.405Z [WARN] [cache-gateway] Eviction policy set to 'noeviction'. Cannot reclaim space.""",
        "status": "open",
        "analysis": {
            "root_cause": {
                "primary_cause": "Redis Cluster Out-Of-Memory Eviction Limit Reached under peak load",
                "explanation": "The cache-gateway server is utilizing Redis for storing session tokens. Peak traffic spiked session size, while the eviction configuration is set to 'noeviction', disabling automatic key release."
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
                    {"source": "Historical Memory", "score": 92}
                ]
            }
        },
        "runtime": {
            "selected_model": "Claude 3.5 Sonnet",
            "routing_reason": "Strong structural cache map formatting analysis performance.",
            "latency": "740ms",
            "estimated_cost": "$0.0022",
            "tokens": "3950",
            "execution_time": "1.1s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 92.0,
            "previous_root_cause": "Memory consumption reached 98.2% with active eviction disabled.",
            "previous_resolution": "Switched eviction policy parameter to volatile-lru on production caches.",
            "lessons_learned": "Keep volatile-lru active on caches where token updates occur periodically.",
            "occurred": "2026-06-26 09:02:44",
            "resolved_by": "DevOps Lead",
            "recovery_time": "6 mins"
        }
    },
    {
        "id": "INC-3940",
        "title": "Kubernetes Pod CrashLoopBackOff in Notification Worker",
        "service_name": "notification-broker",
        "environment": "Staging",
        "severity": "high",
        "raw_log": """2026-06-26T08:12:05.184Z [INFO] [notification-broker] Initializing mail queue listener...
2026-06-26T08:12:12.449Z [FATAL] JavaScript heap out of memory (Limit: 512 MB). Process exited with code 137 (OOMKilled).""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Node.js Heap Out-of-Memory (OOM) inside Kubernetes Pod limits",
                "explanation": "The notification worker crashed with code 137 (OOMKilled) because its memory allocation limits reached the configured ceiling."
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
                    {"source": "Historical Memory", "score": 89}
                ]
            }
        },
        "runtime": {
            "selected_model": "GPT-4o",
            "routing_reason": "General purpose system diagnostics with configuration file parsing.",
            "latency": "620ms",
            "estimated_cost": "$0.0014",
            "tokens": "2840",
            "execution_time": "0.8s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 89.0,
            "previous_root_cause": "OutOfMemory error killed container broker-5b94f.",
            "previous_resolution": "Added memory limits upgrade configurations to Helm deployment files.",
            "lessons_learned": "Keep worker processes constrained to stream processors.",
            "occurred": "2026-06-24 10:48:00",
            "resolved_by": "Kubernetes Operator",
            "recovery_time": "12 mins"
        }
    },
    {
        "id": "INC-3939",
        "title": "Auth Gateway Nil Reference API 500 Spikes",
        "service_name": "identity-auth",
        "environment": "Production",
        "severity": "high",
        "raw_log": """2026-06-26T07:22:15.918Z [ERROR] [identity-auth] TypeError: Cannot read properties of null (reading 'email')
    at AuthHandler.verifySession (src/handlers/auth.ts:114:48)""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Null Pointer Reference in identity-auth Session verification middleware",
                "explanation": "The server threw a 500 error while parsing user headers inside auth.ts session verify."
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
                    {"source": "Historical Memory", "score": 91}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Flash",
            "routing_reason": "Straightforward code syntax trace failure. High inference speed route chosen.",
            "latency": "340ms",
            "estimated_cost": "$0.0004",
            "tokens": "1520",
            "execution_time": "0.5s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 91.0,
            "previous_root_cause": "Misconfigured rate limiting rule blocked EU regions from reading profile maps.",
            "previous_resolution": "Reverted configuration rules to default limit counters.",
            "lessons_learned": "Keep optional variables wrapped in checking handlers before route verification.",
            "occurred": "2026-06-26 06:00:00",
            "resolved_by": "SRE On-Call",
            "recovery_time": "8 mins"
        }
    },
    {
        "id": "INC-3938",
        "title": "Stripe Webhook Signature Decryption Verification Failures",
        "service_name": "checkout-api",
        "environment": "Production",
        "severity": "medium",
        "raw_log": """2026-06-26T06:05:11.233Z [WARN] [checkout-api] Webhook signature validation failed. stripe-signature is invalid.""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Stripe Webhook Signature Expiry due to system clock drift",
                "explanation": "Incoming stripe transactions fail with signature authorization warnings because server clocks drifted by 5 minutes."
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
                    {"source": "Historical Memory", "score": 88}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Flash",
            "routing_reason": "NTP server configuration issue. High logic parsing efficiency required.",
            "latency": "290ms",
            "estimated_cost": "$0.0003",
            "tokens": "1240",
            "execution_time": "0.4s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 88.0,
            "previous_root_cause": "Stripe webhook callbacks timed out due to transacting latency drift.",
            "previous_resolution": "Auto-retried execution and verified auth header patterns.",
            "lessons_learned": "Keep webhooks tolerating slight delay limits when validating timestamps.",
            "occurred": "2026-06-26 02:00:00",
            "resolved_by": "DevOps Engineer",
            "recovery_time": "15 mins"
        }
    },
    # Additional 5 incidents to make it 10
    {
        "id": "INC-3937",
        "title": "AWS S3 Asset Upload Latency Spiked",
        "service_name": "media-processor",
        "environment": "Production",
        "severity": "medium",
        "raw_log": """2026-06-25T11:42:04.102Z [WARN] [media-processor] Upload task to S3 bucket 'assets-prod' took 4522ms.
2026-06-25T11:42:09.112Z [ERROR] [media-processor] SocketTimeoutException: connection to s3.us-east-1.amazonaws.com closed.""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Transient DNS resolution failures in us-east-1 VPC endpoint",
                "explanation": "DNS queries targeting Amazon S3 VPC endpoints experienced packet drop limits inside node network route layers."
            },
            "confidence": 86.0,
            "resolution": {
                "steps": ["Refresh local VPC DNS caching daemon config to use secondary nameservers."],
                "estimated_resolution_time": "10 mins"
            },
            "prevention": {
                "best_practices": ["Setup local S3 gateway routing in the VPC configuration."],
                "infrastructure_improvements": ["Enable cross-region failover buckets."],
                "monitoring_suggestions": ["Alerts on S3 upload latency averaging over 2000ms."],
                "code_improvements": ["Configure exponential backoff and retry rules inside the AWS SDK wrapper."]
            },
            "explainability": {
                "why_reasons": ["AWS API latency metrics mismatch."],
                "evidence": [
                    {"source": "Stack Trace", "score": 82},
                    {"source": "Infrastructure Context", "score": 90}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Flash",
            "routing_reason": "Low logical complexity. VPC networking logs parsing route chosen.",
            "latency": "220ms",
            "estimated_cost": "$0.0002",
            "tokens": "840",
            "execution_time": "0.3s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 81.0,
            "previous_root_cause": "AWS us-east-1 DNS server degradation.",
            "previous_resolution": "Switched DNS routing to local resolver daemons.",
            "lessons_learned": "Avoid blocking request threads during media uploads; use background jobs.",
            "occurred": "2026-06-20 14:02:11",
            "resolved_by": "On-Call Engineer",
            "recovery_time": "22 mins"
        }
    },
    {
        "id": "INC-3936",
        "title": "ElasticSearch Disk Space Capacity Outage Warning",
        "service_name": "logging-cluster",
        "environment": "Production",
        "severity": "high",
        "raw_log": """2026-06-25T02:11:00.111Z [FATAL] [es-node-3] Disk usage is at 96%. Setting indices to read-only mode block.
2026-06-25T02:11:05.141Z [ERROR] [api-gateway] Failed to write index log audit: index read-only block.""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Logstash rotate scripts failed to clear indices over 30 days old",
                "explanation": "CRON daemon script on logstash node stopped running, causing raw debug logs to pool and occupy node disk limits."
            },
            "confidence": 95.0,
            "resolution": {
                "steps": ["Manually run ES index delete script to purge logs from June 2026.", "Restart cron service on Logstash hosts."],
                "estimated_resolution_time": "15 mins"
            },
            "prevention": {
                "best_practices": ["Use Elasticsearch ILM policies instead of raw cron script indexes deletes."],
                "infrastructure_improvements": ["Expand EBS disk sizes on Elasticsearch data instances."],
                "monitoring_suggestions": ["ES disk space triggers alarms when utilization climbs above 85%."],
                "code_improvements": ["Check Logstash index formatting outputs for redundancy parameters."]
            },
            "explainability": {
                "why_reasons": ["Log retention failures identified."],
                "evidence": [
                    {"source": "Stack Trace", "score": 90},
                    {"source": "Historical Memory", "score": 95}
                ]
            }
        },
        "runtime": {
            "selected_model": "Claude 3.5 Sonnet",
            "routing_reason": "High details in Elasticsearch clusters topology settings configuration.",
            "latency": "710ms",
            "estimated_cost": "$0.0020",
            "tokens": "3820",
            "execution_time": "1.0s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 95.0,
            "previous_root_cause": "ElasticSearch cluster entered disk space lock.",
            "previous_resolution": "Triggered storage scaling and purged debug indexes.",
            "lessons_learned": "Enforce ES ILM configurations inside indexing setups.",
            "occurred": "2026-06-15 01:12:00",
            "resolved_by": "Ops Manager",
            "recovery_time": "45 mins"
        }
    },
    {
        "id": "INC-3935",
        "title": "RabbitMQ Broker Node Memory Alarm Triggered",
        "service_name": "queue-broker",
        "environment": "Production",
        "severity": "high",
        "raw_log": """2026-06-24T18:14:02.105Z [ERROR] [rabbitmq-node-1] Memory limit alarm hit: used_memory=6.4GB limit=6.0GB.
2026-06-24T18:14:02.106Z [WARN] [rabbitmq-node-1] Blocking all publishers to prevent node crash.""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Dead letter exchanges pooling notification delivery retries",
                "explanation": "Mail worker failures caused millions of alerts messages to loop continuously inside RabbitMQ broker instances without eviction timelines."
            },
            "confidence": 90.0,
            "resolution": {
                "steps": ["Purge dead letter queues to release memory blocks.", "Deploy notification-worker fixes to resume queue consumption."],
                "estimated_resolution_time": "12 mins"
            },
            "prevention": {
                "best_practices": ["Always define TTL expiration counts on message queues."],
                "infrastructure_improvements": ["Scale queue instances RAM limits to 12GB."],
                "monitoring_suggestions": ["Alarms on queue message depth peaking over 50k items."],
                "code_improvements": ["Refactor client apps to reject duplications before publisher routes."]
            },
            "explainability": {
                "why_reasons": ["Unconsumed queues depth analysis match."],
                "evidence": [
                    {"source": "Stack Trace", "score": 88},
                    {"source": "Runtime Metrics", "score": 93}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Pro",
            "routing_reason": "High complexity context. Loop feedback dependencies in queues require deep reasoning models.",
            "latency": "850ms",
            "estimated_cost": "$0.0019",
            "tokens": "4500",
            "execution_time": "1.3s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 90.0,
            "previous_root_cause": "Queue broker blocked publishers during load surges.",
            "previous_resolution": "Switched configurations to write messages to disk and purged dead queues.",
            "lessons_learned": "Never run messaging brokers without queue limits configuration.",
            "occurred": "2026-06-10 11:20:00",
            "resolved_by": "On-Call SRE",
            "recovery_time": "30 mins"
        }
    },
    {
        "id": "INC-3934",
        "title": "Nginx Ingress Gateway LB Connection Refused",
        "service_name": "web-gateway",
        "environment": "Production",
        "severity": "critical",
        "raw_log": """2026-06-23T22:04:12.102Z [ERROR] [nginx-ingress] upstream_connect_failed: connection refused to backend-api (10.244.2.45:3000)
2026-06-23T22:04:12.103Z [INFO] [nginx-ingress] GET /v1/users - 502 Bad Gateway""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Backend API pods crashed due to unhandled promise rejection",
                "explanation": "A code deployment in the user signup controller threw an exception when parsing nested addresses. The Node.js process crashed and was slow to recover, causing Nginx upstream routing connection refusals."
            },
            "confidence": 93.0,
            "resolution": {
                "steps": ["Revert backend-api service deployment to version v1.22.4.", "Scale API pods limit from 2 to 5 to handle incoming surges."],
                "estimated_resolution_time": "5 mins"
            },
            "prevention": {
                "best_practices": ["Always handle uncaught exceptions inside Node.js applications."],
                "infrastructure_improvements": ["Implement blue-green deployments for zero-downtime rollbacks."],
                "monitoring_suggestions": ["Set Slack warnings if HTTP 502 status responses count exceeds 10 per minute."],
                "code_improvements": ["Add global error handling middleware in express.js bootstrap routes."]
            },
            "explainability": {
                "why_reasons": ["Deployment timing match."],
                "evidence": [
                    {"source": "Stack Trace", "score": 95},
                    {"source": "Infrastructure Context", "score": 91}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Pro",
            "routing_reason": "High complexity. Cross-system diagnostic tracing from gateway to target server processes.",
            "latency": "780ms",
            "estimated_cost": "$0.0016",
            "tokens": "4100",
            "execution_time": "1.2s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 93.0,
            "previous_root_cause": "Nginx Ingress gateway returning 502 errors after a code upgrade.",
            "previous_resolution": "Reverted target service deployment and implemented promise checking filters.",
            "lessons_learned": "Enforce thorough unit checks on new routing controllers before deployment commits.",
            "occurred": "2026-06-18 20:11:42",
            "resolved_by": "Deployment Lead",
            "recovery_time": "7 mins"
        }
    },
    {
        "id": "INC-3933",
        "title": "Billing Worker Node CPU Throttled",
        "service_name": "billing-worker",
        "environment": "Staging",
        "severity": "low",
        "raw_log": """2026-06-22T14:02:11.102Z [WARN] [billing-worker] CPU utilization reached 98.4% limit thresholds.
2026-06-22T14:02:15.115Z [INFO] Kubelet: Container billing-worker CPU throttled by group scheduler limit.""",
        "status": "resolved",
        "analysis": {
            "root_cause": {
                "primary_cause": "Infinite loop in PDF invoice compiler callback",
                "explanation": "A regression inside formatting.ts generated infinite layout pages when parsing long billing lists, locking worker thread CPUs."
            },
            "confidence": 88.0,
            "resolution": {
                "steps": ["Apply limit constraints to pagination loops inside invoice compilers.", "Increase pod CPU allocation from 0.5 to 1.5 cores inside Kubernetes specs."],
                "estimated_resolution_time": "7 mins"
            },
            "prevention": {
                "best_practices": ["Avoid unconstrained pagination counters in background workers."],
                "infrastructure_improvements": ["Scale node scheduler limits for staging processes."],
                "monitoring_suggestions": ["Alerts on container CPU throttling percentages exceeding 40%."],
                "code_improvements": ["Refactor invoice compiling layout loops to use max iterations guards."]
            },
            "explainability": {
                "why_reasons": ["Loop complexity identified."],
                "evidence": [
                    {"source": "Stack Trace", "score": 92},
                    {"source": "Runtime Metrics", "score": 88}
                ]
            }
        },
        "runtime": {
            "selected_model": "Gemini 1.5 Flash",
            "routing_reason": "Direct code regression. Routine checkups mapped in Flash pipelines.",
            "latency": "280ms",
            "estimated_cost": "$0.0003",
            "tokens": "1120",
            "execution_time": "0.4s",
            "budget_status": "Optimal"
        },
        "memory": {
            "similarity": 85.0,
            "previous_root_cause": "Worker CPU lock caused by infinite recursion loops.",
            "previous_resolution": "Refactored loop terminations and increased CPU limits.",
            "lessons_learned": "Enforce test cases checking long report compilation sizes.",
            "occurred": "2026-06-12 09:12:00",
            "resolved_by": "Developer On-Call",
            "recovery_time": "15 mins"
        }
    }
]

def seed_database(db: Session):
    """Deletes existing tables and inserts 10 realistic seeded records."""
    logger.info("Initializing database tables seed sequence...")
    
    # Check if database is already seeded
    existing_count = db.query(Incident).count()
    if existing_count > 0:
        logger.info(f"Database already contains {existing_count} records. Skipping seed.")
        return
        
    for inc_data in SEED_INCIDENTS:
        # Create Incident entity
        incident = Incident(
            id=inc_data["id"],
            title=inc_data["title"],
            service_name=inc_data["service_name"],
            environment=inc_data["environment"],
            severity=inc_data["severity"],
            raw_log=inc_data["raw_log"],
            status=inc_data["status"]
        )
        db.add(incident)
        db.flush()  # Generate incident link references
        
        # 1. Create AnalysisResult entity
        analysis_data = inc_data["analysis"]
        analysis = AnalysisResult(
            id=f"ANL-{uuid.uuid4().hex[:8].upper()}",
            incident_id=incident.id,
            root_cause=analysis_data["root_cause"],
            confidence=analysis_data["confidence"],
            resolution=analysis_data["resolution"],
            prevention=analysis_data["prevention"],
            explainability=analysis_data.get("explainability")
        )
        db.add(analysis)
        
        # 2. Create RuntimeLog entity
        runtime_data = inc_data["runtime"]
        runtime = RuntimeLog(
            id=f"RTL-{uuid.uuid4().hex[:8].upper()}",
            incident_id=incident.id,
            selected_model=runtime_data["selected_model"],
            routing_reason=runtime_data["routing_reason"],
            latency=runtime_data["latency"],
            estimated_cost=runtime_data["estimated_cost"],
            tokens=runtime_data["tokens"],
            execution_time=runtime_data["execution_time"],
            budget_status=runtime_data["budget_status"]
        )
        db.add(runtime)
        
        # 3. Create MemoryEntry entity
        memory_data = inc_data["memory"]
        memory = MemoryEntry(
            id=f"MEM-{uuid.uuid4().hex[:8].upper()}",
            incident_id=incident.id,
            similarity=memory_data["similarity"],
            previous_root_cause=memory_data["previous_root_cause"],
            previous_resolution=memory_data["previous_resolution"],
            lessons_learned=memory_data["lessons_learned"],
            occurred=memory_data.get("occurred"),
            resolved_by=memory_data.get("resolved_by"),
            recovery_time=memory_data.get("recovery_time")
        )
        db.add(memory)
        
    db.commit()
    logger.info("Successfully seeded SQLite database with 10 incidents and diagnostic metrics.")

if __name__ == "__main__":
    from app.database.session import SessionLocal
    logger.info("Running database seed CLI script...")
    db_session = SessionLocal()
    try:
        seed_database(db_session)
    finally:
        db_session.close()
