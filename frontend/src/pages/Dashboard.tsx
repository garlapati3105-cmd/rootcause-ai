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

// Skeletons
import {
  StatsGridSkeleton,
  AIInsightsSkeleton,
  ChartSkeleton,
  TableSkeleton,
  RuntimeSkeleton,
} from "../components/dashboard/DashboardSkeletons";

// Data & Helpers
import {
  MOCK_HEALTH,
  MOCK_STATS,
  MOCK_AI_INSIGHT,
  MOCK_RUNTIME,
  MOCK_INCIDENTS,
  generateIncidentTrendData,
} from "../services/mockData";
import { formatLatency } from "../utils/formatLatency";
import { formatCost, formatCompactNumber } from "../utils/formatCost";
import { CHART_COLORS } from "../constants/charts";
import type { IncidentSeverity } from "../types/incident";
import type { SeverityDistributionPoint } from "../types/dashboard";

export const Dashboard: React.FC = () => {
  const { toast } = useToast();
  
  // Dashboard simulation states
  const [loading, setLoading] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dynamic simulation controls trigger
  const handleToggleLoading = () => {
    setLoading(true);
    toast("Simulating Loading State", "Retrieving fresh telemetry streams...", "info", 1500);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  };

  const handleToggleState = () => {
    setIsEmpty((prev) => {
      const next = !prev;
      if (next) {
        toast("Empty (Healthy) State Active", "Simulated healthy clusters with no incidents.", "success");
      } else {
        toast("Active Incidents Restored", "Reloaded active production logs.", "info");
      }
      return next;
    });
  };

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
    toast("Telemetry Refreshed", "Loaded latest metrics from active servers.", "success");
    setTimeout(() => {
      setLoading(false);
    }, 800);
  };

  // Memoized stats, charts, and table lists based on states
  const stats = MOCK_STATS(isEmpty);
  const trendData = generateIncidentTrendData(isEmpty);
  const severityDistribution: SeverityDistributionPoint[] = [
    { name: "critical" as IncidentSeverity, value: isEmpty ? 0 : 2, color: CHART_COLORS.critical },
    { name: "high" as IncidentSeverity, value: isEmpty ? 0 : 8, color: CHART_COLORS.high },
    { name: "medium" as IncidentSeverity, value: isEmpty ? 0 : 15, color: CHART_COLORS.medium },
    { name: "low" as IncidentSeverity, value: isEmpty ? 0 : 25, color: CHART_COLORS.low },
  ];
  const incidents = isEmpty ? [] : MOCK_INCIDENTS;

  const handleInvestigateIncident = (inc: any) => {
    toast(
      "Analyzing Incident Logs...",
      `AI Copilot has initiated diagnostic trace runs on ${inc.id}.`,
      "info"
    );
  };

  const handleQuickAction = (actionId: string) => {
    if (actionId === "analyze") {
      toast("Initiating Agent Suite", "AI context loaders initialized.", "info");
    } else if (actionId === "import-logs") {
      toast("Import Panel Triggered", "Select local syslog dump mapping to upload.", "info");
    } else if (actionId === "history") {
      toast("Querying Audit database", "Loading last 90 days records.", "info");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Simulation Dashboard Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.SlidersHorizontal className="w-4 h-4 text-blue-500" />
            Prototype Simulation Controls
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            Toggle state behaviors to demonstrate how the UI handles various SRE states.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleLoading}
            disabled={loading}
            className="text-[11px] h-8 bg-slate-950/40 hover:bg-slate-900 border-slate-800/80"
          >
            <Icons.RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-500" : ""}`} />
            <span>Simulate Loading</span>
          </Button>

          <Button
            variant={isEmpty ? "primary" : "outline"}
            size="sm"
            onClick={handleToggleState}
            className="text-[11px] h-8 transition-all"
          >
            <Icons.Activity className="w-3.5 h-3.5" />
            <span>{isEmpty ? "Load Incidents" : "Empty State (Healthy)"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            className="text-[11px] h-8 border border-slate-700/60"
          >
            <Icons.RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Telemetry</span>
          </Button>
        </div>
      </div>

      {/* --- DASHBOARD SECTION --- */}
      {loading ? (
        // Render Skeletons in identical order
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
          <HealthBanner health={MOCK_HEALTH} onRefresh={handleRefresh} />

          {/* 2. Top Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((card) => {
              const IconComponent = Icons[card.iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
              
              // Custom trend indicator styling
              const isUpBad = card.title === "Open Incidents";
              
              let badgeColor = "text-slate-400 bg-slate-500/10 border-slate-500/20";
              let TrendIcon = Icons.Minus;
              
              if (card.status === "up") {
                TrendIcon = Icons.ArrowUpRight;
                badgeColor = (isUpBad) 
                  ? "text-red-400 bg-red-500/10 border-red-500/20" 
                  : "text-green-400 bg-green-500/10 border-green-500/20";
              } else if (card.status === "down") {
                TrendIcon = Icons.ArrowDownRight;
                badgeColor = (card.title === "Average Resolution Time")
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

          {/* 4. AI Insights Card (Hero Banner) */}
          {!isEmpty && (
            <AIInsights insight={MOCK_AI_INSIGHT} onDeployFix={onDeployFixSimulated} />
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
                <p className="text-[10px] text-slate-500 mt-0.5">List of active alerts generated by local syslog daemons.</p>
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
                  {formatLatency(MOCK_RUNTIME.averageLatency)}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Average run latency for LLM context processing.</p>
              </div>

              {/* Estimated Cost */}
              <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Estimated API Spend
                </span>
                <span className="text-lg font-bold text-emerald-400 mt-1.5 block tracking-tight">
                  {formatCost(MOCK_RUNTIME.estimatedCost)}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">SRE billing run aggregate costs today.</p>
              </div>

              {/* Requests Processed */}
              <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Requests Processed
                </span>
                <span className="text-lg font-bold text-slate-100 mt-1.5 block tracking-tight">
                  {formatCompactNumber(MOCK_RUNTIME.requestsProcessed)}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Syslog entries analyzed by RootCause filters.</p>
              </div>

              {/* Model Usage Details */}
              <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md flex flex-col justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Model Usage Breakdowns
                </span>
                <div className="space-y-1.5 mt-2">
                  {MOCK_RUNTIME.modelUsage.map((mod) => (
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
        </motion.div>
      )}
    </div>
  );

  function onDeployFixSimulated() {
    toast("Autopilot Deploy Succeeded", "Postgres pools migrated successfully, DB connections dropped to 14/300.", "success");
  }
};
