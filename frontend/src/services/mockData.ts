

import type { Incident } from "../types/incident";
import type { RuntimeMetrics } from "../types/runtime";
import type { InfrastructureHealth, AIInsight, StatCardData, IncidentTrendPoint } from "../types/dashboard";

export const MOCK_HEALTH: InfrastructureHealth = {
  status: "healthy",
  healthScore: 98.4,
  criticalAlertsCount: 0,
  lastUpdated: "Just now",
};

export const MOCK_STATS = (isEmptyState: boolean = false): StatCardData[] => {
  if (isEmptyState) {
    return [
      {
        title: "Open Incidents",
        value: 0,
        change: -100,
        timeframe: "vs last hour",
        status: "down",
        iconName: "ShieldAlert",
      },
      {
        title: "Resolved Today",
        value: 12,
        change: 0,
        timeframe: "vs average",
        status: "neutral",
        iconName: "CheckCircle",
      },
      {
        title: "Memory Entries",
        value: 842,
        change: 0,
        timeframe: "since deployment",
        status: "neutral",
        iconName: "BrainCircuit",
      },
      {
        title: "Average Resolution Time",
        value: "0m",
        change: -100,
        timeframe: "vs last week",
        status: "down",
        iconName: "Clock",
      },
    ];
  }

  return [
    {
      title: "Open Incidents",
      value: 2,
      change: 1,
      timeframe: "vs last hour",
      status: "up",
      iconName: "ShieldAlert",
    },
    {
      title: "Resolved Today",
      value: 14,
      change: 24,
      timeframe: "vs average",
      status: "up",
      iconName: "CheckCircle",
    },
    {
      title: "Memory Entries",
      value: 854,
      change: 12,
      timeframe: "since last deployment",
      status: "up",
      iconName: "BrainCircuit",
    },
    {
      title: "Average Resolution Time",
      value: "18.5m",
      change: -14,
      timeframe: "vs last week",
      status: "down", // down is good for resolution time!
      iconName: "Clock",
    },
  ];
};

export const MOCK_AI_INSIGHT: AIInsight = {
  recurringIncident: "Database Connection Pool Exhaustion (PostgreSQL)",
  predictedRootCause: "SaaS traffic spike coupled with microservices leaking connection objects because of missing client close blocks in node billing endpoints.",
  mitigationRecommendation: "Deploy client connections pooled via connection proxy PgBouncer, enable connection auto-kill configs, and increase max_connections in postgresql.conf to 300.",
  confidenceScore: 94,
  estimatedTimeSaved: "3.5 hrs",
  occurrenceCount: 12,
};

export const MOCK_RUNTIME: RuntimeMetrics = {
  averageLatency: 124.5,
  estimatedCost: 18.42,
  requestsProcessed: 148204,
  modelUsage: [
    {
      modelName: "Gemini 1.5 Pro",
      requests: 5240,
      percentage: 38,
      cost: 7.84,
    },
    {
      modelName: "Claude 3.5 Sonnet",
      requests: 3820,
      percentage: 28,
      cost: 6.22,
    },
    {
      modelName: "GPT-4o",
      requests: 2950,
      percentage: 21,
      cost: 3.42,
    },
    {
      modelName: "Gemini 1.5 Flash",
      requests: 1810,
      percentage: 13,
      cost: 0.94,
    },
  ],
};

// Generates 30 days of incidents analytics data
export const generateIncidentTrendData = (isEmptyState: boolean = false): IncidentTrendPoint[] => {
  const data: IncidentTrendPoint[] = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateString = date.toISOString().split("T")[0];
    
    if (isEmptyState) {
      data.push({
        date: dateString,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        total: 0,
      });
      continue;
    }

    // Generate random values with a weekly pattern
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const base = isWeekend ? 1 : 4;
    
    const critical = Math.max(0, Math.floor(Math.random() * 2) + (i === 1 ? 1 : 0) - (isWeekend ? 1 : 0));
    const high = Math.max(0, Math.floor(Math.random() * 3) + (isWeekend ? 0 : 1));
    const medium = Math.floor(Math.random() * 4) + base;
    const low = Math.floor(Math.random() * 5) + base + 1;
    const total = critical + high + medium + low;
    
    data.push({
      date: dateString,
      critical,
      high,
      medium,
      low,
      total,
    });
  }
  
  return data;
};

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: "INC-3942",
    title: "Database Connection Pool Exhaustion (PostgreSQL)",
    severity: "critical",
    status: "investigating",
    assignedModel: "Gemini 1.5 Pro",
    createdAt: new Date(new Date().getTime() - 15 * 60 * 1000).toISOString(), // 15m ago
    service: "db-service",
    description: "Active database connection pool count has peaked at 100/100, causing connection timeouts for frontend client requests.",
  },
  {
    id: "INC-3941",
    title: "Redis Cluster Out-Of-Memory Eviction Policy Triggered",
    severity: "high",
    status: "open",
    assignedModel: "Claude 3.5 Sonnet",
    createdAt: new Date(new Date().getTime() - 45 * 60 * 1000).toISOString(), // 45m ago
    service: "cache-gateway",
    description: "Memory consumption has reached 98.2% limit. Keys are being evicted using LRU strategy, causing high cache misses.",
  },
  {
    id: "INC-3940",
    title: "Auth Service Rate Limiter Denying Valid Traffic",
    severity: "medium",
    status: "resolved",
    assignedModel: "GPT-4o",
    createdAt: new Date(new Date().getTime() - 4 * 3600 * 1000).toISOString(), // 4h ago
    service: "identity-auth",
    description: "A misconfigured rate-limiting rule blocked valid users trying to log in from EU regions. Reverted the limit to 500 req/min.",
  },
  {
    id: "INC-3939",
    title: "Billing Webhook Delivery Failures",
    severity: "low",
    status: "resolved",
    assignedModel: "Gemini 1.5 Flash",
    createdAt: new Date(new Date().getTime() - 8 * 3600 * 1000).toISOString(), // 8h ago
    service: "billing-worker",
    description: "Stripe event webhooks failed with 504 gateway timeout. Auto-retried and completed after 3 attempts.",
  },
  {
    id: "INC-3938",
    title: "AWS S3 Bucket Upload Latency Spiked",
    severity: "medium",
    status: "resolved",
    assignedModel: "Gemini 1.5 Flash",
    createdAt: new Date(new Date().getTime() - 20 * 3600 * 1000).toISOString(), // 20h ago
    service: "media-processor",
    description: "Average asset uploads to us-east-1 buckets exceeded 2500ms, due to transient AWS routing congestion.",
  },
  {
    id: "INC-3937",
    title: "Payment Gateway Endpoint Timeout",
    severity: "critical",
    status: "resolved",
    assignedModel: "Gemini 1.5 Pro",
    createdAt: new Date(new Date().getTime() - 28 * 3600 * 1000).toISOString(), // 1.1d ago
    service: "checkout-api",
    description: "API checkouts returned 502 gateway error. Found Stripe API endpoint responding with >10s latency, routed via backup gateway.",
  },
  {
    id: "INC-3936",
    title: "ElasticSearch Node Out of Disk Space Warning",
    severity: "high",
    status: "resolved",
    assignedModel: "Claude 3.5 Sonnet",
    createdAt: new Date(new Date().getTime() - 36 * 3600 * 1000).toISOString(), // 1.5d ago
    service: "logging-cluster",
    description: "Node ES-3 reported disk usage at 91%, causing cluster to enter read-only block. Log rotations were triggered and cleaned up older indices.",
  },
  {
    id: "INC-3935",
    title: "Kubernetes Pod CrashLoopBackOff in Notification Worker",
    severity: "high",
    status: "resolved",
    assignedModel: "GPT-4o",
    createdAt: new Date(new Date().getTime() - 48 * 3600 * 1000).toISOString(), // 2d ago
    service: "notification-broker",
    description: "OutOfMemory (OOM) error killed pod broker-5b94f. Added RAM limits to 512MB inside container spec to stabilize execution.",
  },
];
