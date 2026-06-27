/**
 * useApi.ts – React hooks for RootCause AI data fetching
 */
import { useState, useEffect, useCallback } from "react";
import {
  fetchIncidents,
  fetchRuntimeMetrics,
  fetchMemoryEntries,
  fetchDashboardStats,
  analyzeIncident,
  saveResolution,
  type FrontendIncident,
  type FrontendAnalysisResult,
  type BackendRuntimeMetrics,
  type BackendMemoryEntry,
  type BackendDashboardStats,
} from "../services/api";
import type { IncidentTrendPoint, SeverityDistributionPoint } from "../types/dashboard";
import { CHART_COLORS } from "../constants/charts";
import type { IncidentSeverity } from "../types/incident";

// ---------------------------------------------------------------------------
// Dashboard data hook
// ---------------------------------------------------------------------------
export interface DashboardData {
  incidents: FrontendIncident[];
  runtime: BackendRuntimeMetrics | null;
  stats: BackendDashboardStats | null;
  trendData: IncidentTrendPoint[];
  severityDistribution: SeverityDistributionPoint[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

function buildTrendData(incidents: FrontendIncident[]): IncidentTrendPoint[] {
  // Build a 30-day map of incident counts per day per severity
  const now = new Date();
  const days: IncidentTrendPoint[] = [];

  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().split("T")[0];
    days.push({ date: key, critical: 0, high: 0, medium: 0, low: 0, total: 0 });
  }

  for (const inc of incidents) {
    const day = inc.createdAt.split("T")[0];
    const point = days.find((p) => p.date === day);
    if (point) {
      point[inc.severity as keyof Pick<IncidentTrendPoint, "critical" | "high" | "medium" | "low">]++;
      point.total++;
    }
  }

  return days;
}

function buildSeverityDistribution(incidents: FrontendIncident[]): SeverityDistributionPoint[] {
  const counts: Record<IncidentSeverity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const inc of incidents) counts[inc.severity]++;
  return [
    { name: "critical", value: counts.critical, color: CHART_COLORS.critical },
    { name: "high", value: counts.high, color: CHART_COLORS.high },
    { name: "medium", value: counts.medium, color: CHART_COLORS.medium },
    { name: "low", value: counts.low, color: CHART_COLORS.low },
  ];
}

export function useDashboardData(): DashboardData {
  const [incidents, setIncidents] = useState<FrontendIncident[]>([]);
  const [runtime, setRuntime] = useState<BackendRuntimeMetrics | null>(null);
  const [stats, setStats] = useState<BackendDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([fetchIncidents(), fetchRuntimeMetrics(), fetchDashboardStats()])
      .then(([incs, rt, st]) => {
        if (cancelled) return;
        setIncidents(incs);
        setRuntime(rt);
        setStats(st);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [refreshKey]);

  return {
    incidents,
    runtime,
    stats,
    trendData: buildTrendData(incidents),
    severityDistribution: buildSeverityDistribution(incidents),
    loading,
    error,
    refresh,
  };
}

// ---------------------------------------------------------------------------
// Incident list hook (History page)
// ---------------------------------------------------------------------------
export interface IncidentListData {
  incidents: FrontendIncident[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useIncidents(): IncidentListData {
  const [incidents, setIncidents] = useState<FrontendIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchIncidents()
      .then((data) => { if (!cancelled) setIncidents(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [refreshKey]);

  return { incidents, loading, error, refresh };
}

// ---------------------------------------------------------------------------
// Memory entries hook
// ---------------------------------------------------------------------------
export interface MemoryData {
  entries: BackendMemoryEntry[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useMemoryEntries(): MemoryData {
  const [entries, setEntries] = useState<BackendMemoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchMemoryEntries()
      .then((data) => { if (!cancelled) setEntries(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [refreshKey]);

  return { entries, loading, error, refresh };
}

// ---------------------------------------------------------------------------
// Runtime metrics hook
// ---------------------------------------------------------------------------
export interface RuntimeData {
  metrics: BackendRuntimeMetrics | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useRuntimeMetrics(): RuntimeData {
  const [metrics, setMetrics] = useState<BackendRuntimeMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchRuntimeMetrics()
      .then((data) => { if (!cancelled) setMetrics(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [refreshKey]);

  return { metrics, loading, error, refresh };
}

// ---------------------------------------------------------------------------
// Analysis submission hook (AnalyzeIncident page)
// ---------------------------------------------------------------------------
export interface AnalysisState {
  result: FrontendAnalysisResult | null;
  loading: boolean;
  error: string | null;
  submitAnalysis: (payload: {
    title: string;
    service_name: string;
    environment: string;
    severity: string;
    selected_tags: string[];
    logs: string;
  }) => Promise<FrontendAnalysisResult | null>;
  commitResolution: (incidentId: string, notes: string) => Promise<void>;
  reset: () => void;
}

export function useAnalysis(): AnalysisState {
  const [result, setResult] = useState<FrontendAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitAnalysis = useCallback(async (payload: {
    title: string;
    service_name: string;
    environment: string;
    severity: string;
    selected_tags: string[];
    logs: string;
  }): Promise<FrontendAnalysisResult | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeIncident(payload);
      setResult(res);
      return res;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Analysis failed";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const commitResolution = useCallback(async (incidentId: string, notes: string) => {
    await saveResolution({
      incidentId,
      notes,
      lessonsLearned: notes,
      tags: "",
    });
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  return { result, loading, error, submitAnalysis, commitResolution, reset };
}
