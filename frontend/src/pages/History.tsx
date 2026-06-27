import React from "react";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import { useIncidents } from "../hooks/useApi";
import { RecentIncidentsTable } from "../components/dashboard/RecentIncidentsTable";
import { Button } from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";
import { TableSkeleton } from "../components/dashboard/DashboardSkeletons";

export const History: React.FC = () => {
  const { toast } = useToast();
  const { incidents, loading, error, refresh } = useIncidents();

  const handleRefresh = () => {
    refresh();
    toast("Audit Log Refreshed", "Fetched latest incident records from database.", "success");
  };

  const handleInvestigate = (inc: any) => {
    toast(
      "Analyzing Incident Logs...",
      `AI Copilot has initiated diagnostic trace runs on ${inc.id}.`,
      "info"
    );
  };

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.Terminal className="w-4 h-4 text-indigo-500" />
            Incident Audit History
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            {loading
              ? "Loading incident records from database..."
              : error
              ? `⚠ Backend unavailable: ${error}`
              : `${incidents.length} incidents retrieved from operational database`}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="text-[11px] h-8 border border-slate-700/60"
        >
          <Icons.RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-500" : ""}`} />
          <span>Refresh Records</span>
        </Button>
      </div>

      {/* Summary Stats */}
      {!loading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Total Incidents",
              value: incidents.length,
              icon: "ShieldAlert",
              color: "text-blue-400",
            },
            {
              label: "Critical",
              value: incidents.filter((i) => i.severity === "critical").length,
              icon: "AlertTriangle",
              color: "text-red-400",
            },
            {
              label: "Resolved",
              value: incidents.filter((i) => i.status === "resolved").length,
              icon: "CheckCircle",
              color: "text-green-400",
            },
            {
              label: "Open / Active",
              value: incidents.filter((i) => i.status !== "resolved").length,
              icon: "Clock",
              color: "text-amber-400",
            },
          ].map((stat) => {
            const IconComponent = (Icons as any)[stat.icon] as React.ComponentType<{ className?: string }>;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass p-4 rounded-xl border border-slate-800/80 shadow-md"
              >
                <div className="flex items-center gap-2">
                  <IconComponent className={`w-4 h-4 ${stat.color}`} />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    {stat.label}
                  </span>
                </div>
                <div className={`text-2xl font-bold mt-1.5 ${stat.color}`}>{stat.value}</div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="animate-pulse">
          <TableSkeleton />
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
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass p-5 rounded-xl border border-slate-800/80 shadow-md"
        >
          <div className="pb-3.5 select-none">
            <h3 className="text-xs font-bold text-slate-200">All Incident Records</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Complete audit log of all incidents analyzed by the RootCause AI platform.
            </p>
          </div>
          <RecentIncidentsTable incidents={incidents} onInvestigate={handleInvestigate} />
        </motion.div>
      )}
    </div>
  );
};
