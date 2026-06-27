export interface TimelineLogStep {
  step: string;
  status: "idle" | "running" | "completed";
  durationMs: number;
  details: string;
}

export interface ExplainabilityEvidence {
  source: string;
  score: number;
}

export interface InteractiveTimelineNode {
  stage: string;
  timestamp: string;
  modelUsed?: string;
  duration?: string;
  confidence?: string;
  notes: string;
  memoryRef?: string;
  runtimeDecision?: string;
}

export interface HindsightMatch {
  similarIncidentFound: boolean;
  incidentId?: string;
  similarityScore?: number;
  previousRootCause?: string;
  previousResolution?: string;
  lessonsLearned?: string;
  occurred?: string;
  resolvedBy?: string;
  recoveryTime?: string;
}

export interface RuntimeMetricsMock {
  selectedModel: string;
  routingReason: string;
  latency: string;
  estimatedCost: string;
  tokensUsed: string;
  executionTime: string;
  budgetStatus: string;
}

export interface AnalysisResult {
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
    evidence: ExplainabilityEvidence[];
  };
  interactiveTimeline: InteractiveTimelineNode[];
  hindsight: HindsightMatch;
  runtime: RuntimeMetricsMock;
}

export function MOCK_ANALYSIS_STEPS(_templateId: string): TimelineLogStep[] {
  return [
    {
      step: "Initializing Diagnosis Workflow",
      status: "completed",
      durationMs: 800,
      details: "[System] CascadeFlow Router activated.\n[System] Ingesting incident payload and initializing context buffer.",
    },
    {
      step: "Hindsight Memory Retrieval",
      status: "completed",
      durationMs: 1200,
      details: "[Memory] Querying vector database for similar historical incidents.\n[Memory] Found 1 high-confidence match (Similarity: 94%).\n[Memory] Injecting historical resolution context into prompt.",
    },
    {
      step: "AI Model Routing Decision",
      status: "completed",
      durationMs: 600,
      details: "[Router] Analyzing log complexity: High stack trace depth detected.\n[Router] Selected optimal model: llama-3.3-70b-versatile for advanced reasoning.",
    },
    {
      step: "Root Cause Inference",
      status: "completed",
      durationMs: 2500,
      details: "[Inference] Sending augmented prompt to Groq API...\n[Inference] Analyzing stack traces and system metrics...\n[Inference] Identified primary anomaly in database connection pool.",
    },
    {
      step: "Generating Resolution Plan",
      status: "completed",
      durationMs: 1500,
      details: "[Planning] Formulating step-by-step mitigation strategy based on AI insights and Hindsight memory.",
    },
    {
      step: "Finalizing Output",
      status: "completed",
      durationMs: 400,
      details: "[System] Formatting response payload.\n[System] Emitting telemetry and runtime metrics.",
    },
  ];
}
