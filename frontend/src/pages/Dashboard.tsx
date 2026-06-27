import React, { useState } from "react";
import * as Icons from "lucide-react";
import { useToast } from "../components/ui/Toast";
import { HealthBanner } from "../components/dashboard/HealthBanner";
import { QuickActions } from "../components/dashboard/QuickActions";
import { AIInsights } from "../components/dashboard/AIInsights";
import { IncidentTrendChart } from "../components/charts/IncidentTrendChart";
import { SeverityDistributionChart } from "../components/charts/SeverityDistributionChart";
import { RecentIncidentsTable } from "../components/dashboard/RecentIncidentsTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { motion } from "framer-motion";

import {
  StatsGridSkeleton,
  AIInsightsSkeleton,
  ChartSkeleton,
  TableSkeleton,
  RuntimeSkeleton,
} from "../components/dashboard/DashboardSkeletons";

import { useDashboardData } from "../hooks/useApi";
import { formatLatency } from "../utils/formatLatency";
import { formatCost, formatCompactNumber } from "../utils/formatCost";
import type { InfrastructureHealth, AIInsight, StatCardData } from "../types/dashboard";

// ---------------------------------------------------------------------------
// Helpers: derive stat cards and health from live backend data
// ---------------------------------------------------------------------------
function buildStats(
  openIncidents: number,
  resolvedToday: number,
  memoryEntries: number,
  avgResolutionMins: number
): StatCardData[] {
  return [
    {
      title: "Open Incidents",
      value: openIncidents,
      change: openIncidents > 0 ? 1 : -100,
      timeframe: "vs last hour",
      status: openIncidents > 0 ? "up" : "down",
      iconName: "ShieldAlert",
    },
    {
      title: "Resolved Today",
      value: resolvedToday,
      change: resolvedToday > 0 ? 24 : 0,
      timeframe: "vs average",
      status: resolvedToday > 0 ? "up" : "neutral",
      iconName: "CheckCircle",
    },
    {
      title: "Memory Entries",
      value: memoryEntries,
      change: 12,
      timeframe: "since last deployment",
      status: "up",
      iconName: "BrainCircuit",
    },
    {
      title: "Average Resolution Time",
      value: `${avgResolutionMins}m`,
      change: -14,
      timeframe: "vs last week",
      status: "down",
      iconName: "Clock",
    },
  ];
}

function buildHealth(
  healthStatus: string,
  healthScore: number,
  criticalAlerts: number
): InfrastructureHealth {
  const statusMap: Record<string, InfrastructureHealth["status"]> = {
    Healthy: "healthy",
    Degraded: "degraded",
    Unavailable: "outage",
    healthy: "healthy",
    degraded: "degraded",
    outage: "outage",
  };
  return {
    status: statusMap[healthStatus] ?? "healthy",
    healthScore: Math.round(healthScore * 10) / 10,
    criticalAlertsCount: criticalAlerts,
    lastUpdated: "Just now",
  };
}

function buildAiInsight(
  openCount: number,
  firstIncidentTitle?: string
): AIInsight {
  return {
    recurringIncident: firstIncidentTitle ?? "Database Connection Pool Exhaustion (PostgreSQL)",
    predictedRootCause:
      "SaaS traffic spike coupled with microservices leaking connection objects due to missing client close blocks.",
    mitigationRecommendation:
      "Deploy PgBouncer connection pooling proxy, enable auto-kill configs, and increase max_connections in postgresql.conf to 300.",
    confidenceScore: 94,
    estimatedTimeSaved: "3.5 hrs",
    occurrenceCount: openCount + 2,
  };
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------
export const Dashboard: React.FC = () => {
  const { toast } = useToast();
  const { incidents, runtime, stats: liveStats, trendData, severityDistribution, loading, error, refresh } =
    useDashboardData();

  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
    refresh();
    toast("Telemetry Refreshed", "Loaded latest metrics from active servers.", "success");
  };

  const handleQuickAction = (actionId: string) => {
    if (actionId === "analyze") {
      toast("Initiating Agent Suite", "AI context loaders initialized.", "info");
    } else if (actionId === "import-logs") {
      toast("Import Panel Triggered", "Select local syslog dump mapping to upload.", "info");
    } else if (actionId === "history") {
      toast("Querying Audit Database", "Loading last 90 days records.", "info");
    }
  };

  const handleInvestigateIncident = (inc: any) => {
    toast(
      "Analyzing Incident Logs...",
      `AI Copilot has initiated diagnostic trace runs on ${inc.id}.`,
      "info"
    );
  };

  function onDeployFixSimulated() {
    toast(
      "Autopilot Deploy Succeeded",
      "Postgres pools migrated successfully, DB connections dropped to 14/300.",
      "success"
    );
  }

  // Build UI shapes from live data (or defaults while loading)
  const openIncidents = liveStats?.open_incidents ?? 0;
  const resolvedToday = liveStats?.resolved_today ?? 0;
  const memoryEntries = liveStats?.memory_entry_count ?? 0;
  const avgResolutionMins = liveStats?.avg_resolution_time_minutes ?? 18.5;
  const healthStatus = liveStats?.health_status ?? "Healthy";
  const healthScore = liveStats?.health_score ?? 98.4;
  const criticalAlerts = liveStats?.critical_alerts_count ?? 0;

  const stats = buildStats(openIncidents, resolvedToday, memoryEntries, avgResolutionMins);
  const health = buildHealth(healthStatus, healthScore, criticalAlerts);
  const firstCritical = incidents.find((i) => i.severity === "critical")?.title;
  const aiInsight = buildAiInsight(openIncidents, firstCritical);

  const isEmpty = !loading && incidents.length === 0;

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Dashboard Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.SlidersHorizontal className="w-4 h-4 text-blue-500" />
            Live SRE Operations Dashboard
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            {loading
              ? "Fetching live telemetry streams from backend..."
              : error
              ? `⚠ Backend unavailable: ${error}`
              : `Connected • ${incidents.length} incidents loaded from database`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="text-[11px] h-8 border border-slate-700/60"
          >
            <Icons.RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-500" : ""}`} />
            <span>Sync Telemetry</span>
          </Button>
        </div>
      </div>

      {/* --- DASHBOARD SECTION --- */}
      {loading ? (
        <div className="space-y-6 md:space-y-8 animate-pulse">
          <Skeleton variant="rect" width="100%" height={80} className="rounded-xl" />
          <StatsGridSkeleton />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="rect" width="100%" height={120} className="rounded-xl" />
            ))}
          </div>
          <AIInsightsSkeleton />
          <ChartSkeleton />
          <TableSkeleton />
          <RuntimeSkeleton />
        </div>
      ) : (
        <motion.div
          key={refreshKey}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="space-y-6 md:space-y-8"
        >
          {/* 1. Infrastructure Health Banner */}
          <HealthBanner health={health} onRefresh={handleRefresh} isLoading={loading} />

          {/* 2. Top Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((card) => {
              const IconComponent = Icons[card.iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;

              const isUpBad = card.title === "Open Incidents";

              let badgeColor = "text-slate-400 bg-slate-500/10 border-slate-500/20";
              let TrendIcon = Icons.Minus;

              if (card.status === "up") {
                TrendIcon = Icons.ArrowUpRight;
                badgeColor = isUpBad
                  ? "text-red-400 bg-red-500/10 border-red-500/20"
                  : "text-green-400 bg-green-500/10 border-green-500/20";
              } else if (card.status === "down") {
                TrendIcon = Icons.ArrowDownRight;
                badgeColor =
                  card.title === "Average Resolution Time"
                    ? "text-green-400 bg-green-500/10 border-green-500/20"
                    : "text-red-400 bg-red-500/10 border-red-500/20";
              }

              return (
                <div
                  key={card.title}
                  className="glass p-5 rounded-xl border border-slate-800/80 relative hover:border-slate-700/80 hover:bg-slate-900/30 transition-all duration-350 shadow-md group"
                >
                  <div className="flex justify-between items-center select-none">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                      {card.title}
                    </span>
                    <div className="p-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 text-slate-400 group-hover:text-slate-200 transition-colors">
                      {IconComponent && <IconComponent className="w-4 h-4" />}
                    </div>
                  </div>

                  <div className="text-xl font-bold text-slate-100 mt-2 block tracking-tight">
                    {card.value}
                  </div>

                  <div className="flex items-center gap-1.5 mt-2.5 select-none">
                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${badgeColor}`}>
                      <TrendIcon className="w-2.5 h-2.5" />
                      {card.change !== 0 ? `${Math.abs(card.change)}%` : "0%"}
                    </span>
                    <span className="text-[10px] text-slate-500">{card.timeframe}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3. Quick Actions Cards */}
          <QuickActions onActionClick={handleQuickAction} />

          {/* 4. AI Insights Card */}
          {!isEmpty && (
            <AIInsights insight={aiInsight} onDeployFix={onDeployFixSimulated} />
          )}

          {/* 5. Chart Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Incident Trend Chart */}
            <div className="lg:col-span-2 glass p-5 rounded-xl border border-slate-800/80 shadow-md">
              <div className="flex items-center justify-between pb-3.5 select-none">
                <div>
                  <h3 className="text-xs font-bold text-slate-200">Incident Frequency Trend</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Time-series audit metrics of the last 30 days.</p>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg text-[10px] font-medium text-slate-400">
                  <Icons.Calendar className="w-3.5 h-3.5 text-blue-500" />
                  <span>Last 30 Days</span>
                </div>
              </div>
              <IncidentTrendChart data={trendData} />
            </div>

            {/* Severity Distribution Pie Chart */}
            <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
              <div className="pb-3.5 select-none">
                <h3 className="text-xs font-bold text-slate-200">Severity Distribution</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Aggregate breakdowns categorized by severity tier.</p>
              </div>
              <SeverityDistributionChart data={severityDistribution} />
            </div>
          </div>

          {/* 6. Recent Incidents Panel */}
          <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
            <div className="flex justify-between items-center pb-3.5 select-none">
              <div>
                <h3 className="text-xs font-bold text-slate-200">Recent Infrastructure Incidents</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {isEmpty
                    ? "No active incidents detected."
                    : `${incidents.length} incidents loaded from database. Updated live.`}
                </p>
              </div>
            </div>

            {isEmpty ? (
              <EmptyState onCtaClick={handleRefresh} />
            ) : (
              <RecentIncidentsTable
                incidents={incidents}
                onInvestigate={handleInvestigateIncident}
              />
            )}
          </div>

          {/* 7. Runtime Analytics Panel */}
          {runtime && (
            <div className="space-y-4">
              <div className="select-none">
                <h3 className="text-xs font-bold text-slate-200">Runtime Intelligence Overview</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Live analytics metrics of executing AI trace runners.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Avg Latency */}
                <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Avg Inference Latency
                  </span>
                  <span className="text-lg font-bold text-slate-100 mt-1.5 block tracking-tight">
                    {formatLatency(runtime.averageLatency)}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">Average run latency for LLM context processing.</p>
                </div>

                {/* Estimated Cost */}
                <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Estimated API Spend
                  </span>
                  <span className="text-lg font-bold text-emerald-400 mt-1.5 block tracking-tight">
                    {formatCost(runtime.estimatedCost)}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">SRE billing run aggregate costs today.</p>
                </div>

                {/* Requests Processed */}
                <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Requests Processed
                  </span>
                  <span className="text-lg font-bold text-slate-100 mt-1.5 block tracking-tight">
                    {formatCompactNumber(runtime.requestsProcessed)}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">Syslog entries analyzed by RootCause filters.</p>
                </div>

                {/* Model Usage Details */}
                <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                    Model Usage Breakdowns
                  </span>
                  <div className="space-y-1.5 mt-2">
                    {runtime.modelUsage.map((mod) => (
                      <div key={mod.modelName} className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400 truncate max-w-[100px]">{mod.modelName}</span>
                        <div className="flex gap-2 items-center">
                          <span className="text-slate-500">{mod.requests} reqs</span>
                          <strong className="text-slate-300 font-semibold">{mod.percentage}%</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
