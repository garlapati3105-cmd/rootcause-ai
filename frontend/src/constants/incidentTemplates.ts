export interface IncidentTemplate {
  id: string;
  name: string;
  title: string;
  service: string;
  environment: "Production" | "Staging" | "Development";
  severity: "critical" | "high" | "medium" | "low";
  tags: string[];
  logs: string;
}

export const INCIDENT_TEMPLATES: IncidentTemplate[] = [
  {
    id: "db-timeout",
    name: "Database Timeout",
    title: "Database Connection Pool Exhaustion (PostgreSQL)",
    service: "billing-service",
    environment: "Production",
    severity: "critical",
    tags: ["Database", "API"],
    logs: `2026-06-26T10:14:02.105Z [ERROR] [billing-service] Failed to acquire client connection from pool. Timeout exceeded (10000ms).
2026-06-26T10:14:02.106Z [WARN] [billing-service] Active connection count has peaked at 100/100 connections.
2026-06-26T10:14:12.112Z [ERROR] [billing-service] POST /v1/charges - 504 Gateway Timeout
    at ConnectionPool.acquire (node_modules/pg-pool/index.js:342:11)
    at async DBService.executeTransaction (src/services/db.ts:84:18)
    at async BillingController.chargeCard (src/controllers/billing.ts:194:5)
2026-06-26T10:14:22.155Z [ERROR] [billing-service] Failed to acquire client connection from pool. Timeout exceeded (10000ms).`
  },
  {
    id: "redis-oom",
    name: "Redis Out Of Memory",
    title: "Redis Cluster Out-Of-Memory Eviction Failure",
    service: "cache-gateway",
    environment: "Production",
    severity: "high",
    tags: ["Redis"],
    logs: `2026-06-26T09:41:20.404Z [ERROR] Redis cluster port 6379: OOM command not allowed when used memory > 'maxmemory'.
2026-06-26T09:41:20.405Z [WARN] [cache-gateway] Eviction policy set to 'noeviction'. Cannot reclaim space.
2026-06-26T09:41:21.012Z [ERROR] [cache-gateway] Failed to write cache key: session_token:usr_938104
    at RedisClient.write (src/clients/redis.ts:98:23)
    at async SessionStore.save (src/stores/sessions.ts:42:15)
2026-06-26T09:41:21.088Z [ERROR] [api-gateway] GET /v1/dashboard - 500 Internal Server Error (Session cache write fail)`
  },
  {
    id: "k8s-crash",
    name: "Kubernetes Pod Crash",
    title: "Kubernetes Pod CrashLoopBackOff in Notification Worker",
    service: "notification-broker",
    environment: "Staging",
    severity: "high",
    tags: ["Networking"],
    logs: `2026-06-26T08:12:05.184Z [INFO] [notification-broker] Initializing mail queue listener daemon...
2026-06-26T08:12:12.449Z [FATAL] JavaScript heap out of memory (Limit: 512 MB). Process exited with code 137 (OOMKilled).
2026-06-26T08:12:13.500Z [INFO] Kubelet: Container notification-broker failed liveness probe. Restarting container...
2026-06-26T08:12:18.991Z [INFO] [notification-broker] Initializing mail queue listener daemon...
2026-06-26T08:12:25.842Z [FATAL] JavaScript heap out of memory (Limit: 512 MB). Process exited with code 137 (OOMKilled).
2026-06-26T08:12:26.901Z [WARN] Kubelet: Pod 'notification-broker-7bc9-x' entered CrashLoopBackOff state.`
  },
  {
    id: "api-500",
    name: "API 500 Errors",
    title: "Auth Gateway Nil Reference API 500 Spikes",
    service: "identity-auth",
    environment: "Production",
    severity: "high",
    tags: ["API", "Authentication"],
    logs: `2026-06-26T07:22:15.918Z [ERROR] [identity-auth] TypeError: Cannot read properties of null (reading 'email')
    at AuthHandler.verifySession (src/handlers/auth.ts:114:48)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    at async ExpressRoute.run (node_modules/express/lib/router/route.js:137:7)
2026-06-26T07:22:16.002Z [ERROR] [api-gateway] Service 'identity-auth' responded with status 500.
2026-06-26T07:22:18.150Z [ERROR] [identity-auth] TypeError: Cannot read properties of null (reading 'email')`
  },
  {
    id: "auth-failure",
    name: "Authentication Failure",
    title: "Stripe Webhook Signature Decryption Verification Failures",
    service: "checkout-api",
    environment: "Production",
    severity: "medium",
    tags: ["Authentication", "API"],
    logs: `2026-06-26T06:05:11.233Z [WARN] [checkout-api] Webhook signature validation failed. Header stripe-signature contains invalid signature.
2026-06-26T06:05:11.234Z [INFO] [checkout-api] Payload digest SHA256 does not match expected webhook payload.
2026-06-26T06:05:11.235Z [ERROR] [checkout-api] POST /v1/webhooks/stripe - 401 Unauthorized (SignatureMismatch)
    at WebhookSignature.verifyHeader (node_modules/stripe/lib/webhooks.js:84:15)
    at async WebhookRoute.post (src/routes/webhooks.ts:24:9)`
  }
];
