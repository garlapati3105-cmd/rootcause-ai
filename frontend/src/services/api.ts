/**
 * api.ts – Typed API client for RootCause AI backend (FastAPI on port 8000)
 *
 * The backend returns camelCase JSON (Pydantic schemas are defined in camelCase).
 * The /api proxy is configured in vite.config.ts → http://127.0.0.1:8000
 */

// ---------------------------------------------------------------------------
// Generic wrapper matching backend APIResponse[T]
// ---------------------------------------------------------------------------
interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  request_id: string;
  execution_time_ms: number;
  api_version: string;
}

// ---------------------------------------------------------------------------
// Backend response schemas (as returned by FastAPI – already camelCase)
// ---------------------------------------------------------------------------

/** Incident as returned by GET /api/incidents */
export interface BackendIncident {
  id: string;
  title: string;
  service_name: string;   // snake_case because IncidentOut inherits from IncidentBase
  environment: string;
  severity: "critical" | "high" | "medium" | "low";
  raw_log: string;
  status: "open" | "investigating" | "resolved";
  created_at: string;
}

/** Analysis result as returned by POST /api/analyze  */
export interface BackendAnalysisResult {
  rootCause: {
    primaryCause: string;
    explanation: string;
    confidence: number;
  };
  severity: {
    level: "critical" | "high" | "medium" | "low";
    businessImpact: string;
    affectedServices: string[];
    estimatedDowntime: string;
  };
  suggestedResolution: {
    steps: string[];
    estimatedResolutionTime: string;
  };
  preventiveRecommendations: {
    bestPractices: string[];
    infrastructureImprovements: string[];
    monitoringSuggestions: string[];
    codeImprovements: string[];
  };
  explainability: {
    whyReasons: string[];
    evidence: Array<{ source: string; score: number }>;
  };
  interactiveTimeline: Array<{
    stage: string;
    timestamp: string;
    modelUsed?: string;
    duration?: string;
    confidence?: string;
    notes: string;
    memoryRef?: string;
    runtimeDecision?: string;
  }>;
  hindsight: {
    similarIncidentFound: boolean;
    incidentId?: string;
    similarityScore?: number;
    previousRootCause?: string;
    previousResolution?: string;
    lessonsLearned?: string;
    occurred?: string;
    resolvedBy?: string;
    recoveryTime?: string;
  };
  runtime: {
    selectedModel: string;
    routingReason: string;
    latency: string;
    estimatedCost: string;
    tokensUsed: string;
    executionTime: string;
    budgetStatus: string;
  };
}

/** Memory entry as returned by GET /api/memory */
export interface BackendMemoryEntry {
  id: string;
  incident_id: string;
  similarity: number;
  previous_root_cause: string;
  previous_resolution: string;
  lessons_learned: string;
  occurred?: string;
  resolved_by?: string;
  recovery_time?: string;
}

/** Runtime metrics as returned by GET /api/runtime */
export interface BackendRuntimeMetrics {
  averageLatency: number;
  estimatedCost: number;
  requestsProcessed: number;
  modelUsage: Array<{
    modelName: string;
    requests: number;
    percentage: number;
    cost: number;
  }>;
}

/** Dashboard stats as returned by GET /api/dashboard/stats */
export interface BackendDashboardStats {
  open_incidents: number;
  resolved_today: number;
  memory_entry_count: number;
  avg_resolution_time_minutes: number;
  health_status: string;
  health_score: number;
  critical_alerts_count: number;
}

// ---------------------------------------------------------------------------
// Frontend-friendly re-exports (the backend already uses camelCase so minimal
// transformation is needed; we just rename snake_case Incident fields)
// ---------------------------------------------------------------------------

export interface FrontendIncident {
  id: string;
  title: string;
  service: string;          // ← from service_name
  environment: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "investigating" | "resolved";
  assignedModel: string;    // derived from runtime log or default
  createdAt: string;        // ← from created_at
  description: string;      // first line of raw_log
}

// The analysis result the frontend panels already consume (matches mock shape exactly)
export interface FrontendAnalysisResult extends BackendAnalysisResult {}

// ---------------------------------------------------------------------------
// Adapters
// ---------------------------------------------------------------------------
export function adaptIncident(b: BackendIncident): FrontendIncident {
  return {
    id: b.id,
    title: b.title,
    service: b.service_name,
    environment: b.environment,
    severity: b.severity,
    status: b.status,
    assignedModel: "llama-3.3-70b-versatile",
    createdAt: b.created_at,
    description: (b.raw_log ?? "").split("\n")[0] || b.title,
  };
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, text);
  }

  const json: ApiResponse<T> = await res.json();
  return json.data;
}

// ---------------------------------------------------------------------------
// API methods
// ---------------------------------------------------------------------------

/** Fetch all incidents from the database */
export async function fetchIncidents(): Promise<FrontendIncident[]> {
  const raw = await apiFetch<BackendIncident[]>("/incidents");
  return raw.map(adaptIncident);
}

/** Fetch a single incident by ID */
export async function fetchIncident(id: string): Promise<FrontendIncident> {
  const raw = await apiFetch<BackendIncident>(`/incidents/${id}`);
  return adaptIncident(raw);
}

/** Fetch global runtime overview metrics */
export async function fetchRuntimeMetrics(): Promise<BackendRuntimeMetrics> {
  return apiFetch<BackendRuntimeMetrics>("/runtime");
}

/** Fetch all Hindsight memory entries */
export async function fetchMemoryEntries(): Promise<BackendMemoryEntry[]> {
  return apiFetch<BackendMemoryEntry[]>("/memory");
}

/** Fetch aggregated dashboard statistics */
export async function fetchDashboardStats(): Promise<BackendDashboardStats> {
  return apiFetch<BackendDashboardStats>("/dashboard/stats");
}

/** Submit an incident for Groq AI + Hindsight + cascadeflow analysis */
export async function analyzeIncident(payload: {
  title: string;
  service_name: string;
  environment: string;
  severity: string;
  selected_tags: string[];
  logs: string;
}): Promise<FrontendAnalysisResult> {
  return apiFetch<FrontendAnalysisResult>("/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** Save resolution notes back to Hindsight memory */
export async function saveResolution(payload: {
  incidentId: string;
  notes: string;
  lessonsLearned: string;
  tags: string;
}): Promise<boolean> {
  return apiFetch<boolean>("/save", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
