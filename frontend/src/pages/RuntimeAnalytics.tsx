import React from "react";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import { useRuntimeMetrics } from "../hooks/useApi";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { useToast } from "../components/ui/Toast";
import { formatLatency } from "../utils/formatLatency";
import { formatCost } from "../utils/formatCost";

const ModelBar: React.FC<{ name: string; requests: number; percentage: number; cost: number; index: number }> = ({
  name,
  requests,
  percentage,
  cost,
  index,
}) => {
  const colors = [
    { bar: "bg-blue-500", text: "text-blue-400", badge: "bg-blue-500/10 border-blue-500/20" },
    { bar: "bg-purple-500", text: "text-purple-400", badge: "bg-purple-500/10 border-purple-500/20" },
    { bar: "bg-emerald-500", text: "text-emerald-400", badge: "bg-emerald-500/10 border-emerald-500/20" },
    { bar: "bg-amber-500", text: "text-amber-400", badge: "bg-amber-500/10 border-amber-500/20" },
  ];
  const c = colors[index % colors.length];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="space-y-1.5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${c.badge} ${c.text} font-semibold`}>
            {name}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="text-slate-500">{requests} reqs</span>
          <span className="text-slate-400 font-semibold">${cost.toFixed(4)}</span>
          <span className={`font-bold tabular-nums ${c.text}`}>{percentage}%</span>
        </div>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, delay: index * 0.07 }}
          className={`h-full ${c.bar} rounded-full`}
        />
      </div>
    </motion.div>
  );
};

export const RuntimeAnalytics: React.FC = () => {
  const { toast } = useToast();
  const { metrics, loading, error, refresh } = useRuntimeMetrics();

  const handleRefresh = () => {
    refresh();
    toast("Runtime Metrics Refreshed", "Fetched latest telemetry from backend.", "success");
  };

  const totalRequests = metrics?.modelUsage.reduce((s, m) => s + m.requests, 0) ?? 0;
  const totalCost = metrics?.modelUsage.reduce((s, m) => s + m.cost, 0) ?? 0;

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.Activity className="w-4 h-4 text-emerald-500" />
            Runtime Intelligence Dashboard
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            {loading
              ? "Fetching telemetry streams from cascadeflow runtime engine..."
              : error
              ? `⚠ Backend unavailable: ${error}`
              : `Live metrics • ${metrics?.requestsProcessed ?? 0} total requests processed`}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="text-[11px] h-8 border border-slate-700/60"
        >
          <Icons.RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-500" : ""}`} />
          <span>Refresh Metrics</span>
        </Button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-slate-900/40 rounded-xl border border-slate-800/60" />
            ))}
          </div>
          <div className="h-64 bg-slate-900/40 rounded-xl border border-slate-800/60" />
        </div>
      ) : error ? (
        <div className="glass p-8 rounded-2xl border border-red-900/40 text-center space-y-4">
          <Icons.AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">Backend Unavailable</h3>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleRefresh}>
            Retry Connection
          </Button>
        </div>
      ) : metrics ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: "Avg Inference Latency",
                value: formatLatency(metrics.averageLatency),
                icon: "Zap",
                color: "text-blue-400",
                note: "ms per LLM completion",
              },
              {
                label: "Total API Spend",
                value: formatCost(metrics.estimatedCost),
                icon: "DollarSign",
                color: "text-emerald-400",
                note: "cumulative cost today",
              },
              {
                label: "Requests Processed",
                value: metrics.requestsProcessed.toLocaleString(),
                icon: "BarChart2",
                color: "text-purple-400",
                note: "total analyzed by AI",
              },
              {
                label: "Active Models",
                value: metrics.modelUsage.length,
                icon: "Cpu",
                color: "text-amber-400",
                note: "models in rotation",
              },
            ].map((kpi, i) => {
              const IconCmp = (Icons as any)[kpi.icon] as React.ComponentType<{ className?: string }>;
              return (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="glass p-5 rounded-xl border border-slate-800/80 shadow-md"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconCmp className={`w-4 h-4 ${kpi.color}`} />
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">{kpi.label}</span>
                  </div>
                  <div className={`text-xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</div>
                  <p className="text-[9px] text-slate-500 mt-0.5">{kpi.note}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Model Usage Breakdown */}
          <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
            <div className="flex items-center justify-between pb-4 select-none">
              <div>
                <h3 className="text-xs font-bold text-slate-200">Model Usage Distribution</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Breakdown of AI model selection by cascadeflow routing engine.
                </p>
              </div>
              <Badge variant="neutral">
                <Icons.Cpu className="w-3 h-3" />
                <span>{metrics.modelUsage.length} Models</span>
              </Badge>
            </div>

            <div className="space-y-4">
              {metrics.modelUsage.map((m, i) => (
                <ModelBar
                  key={m.modelName}
                  name={m.modelName}
                  requests={m.requests}
                  percentage={m.percentage}
                  cost={m.cost}
                  index={i}
                />
              ))}
            </div>

            {/* Totals footer */}
            <div className="mt-5 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
              <span className="text-slate-500">
                Total: <strong className="text-slate-300">{totalRequests.toLocaleString()} requests</strong>
              </span>
              <span className="text-slate-500">
                Total cost: <strong className="text-emerald-400">${totalCost.toFixed(4)}</strong>
              </span>
            </div>
          </div>

          {/* System Health Summary */}
          <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md">
            <h3 className="text-xs font-bold text-slate-200 pb-4">System Performance Summary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-lg">
                <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">Routing Engine</span>
                <p className="text-xs text-slate-300">cascadeflow routing all requests via ComplexityAgent → RoutingAgent → AnalysisAgent pipeline.</p>
              </div>
              <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-lg">
                <span className="text-[9px] text-blue-400 font-bold uppercase tracking-wider block mb-1">Memory Integration</span>
                <p className="text-xs text-slate-300">Hindsight memory consulted on every analysis run. Historical matches augment LLM context.</p>
              </div>
              <div className="p-3 bg-purple-950/20 border border-purple-900/30 rounded-lg">
                <span className="text-[9px] text-purple-400 font-bold uppercase tracking-wider block mb-1">Cost Optimization</span>
                <p className="text-xs text-slate-300">BudgetManager enforces daily spend limits and auto-downgrades model tier when thresholds approach.</p>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
};
