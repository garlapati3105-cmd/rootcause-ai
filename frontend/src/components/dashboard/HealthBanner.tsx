import { ShieldCheck, AlertCircle, RefreshCw } from "lucide-react";
import type { InfrastructureHealth } from "../../types/dashboard";
import { StatusIndicator } from "../ui/StatusIndicator";

export interface HealthBannerProps {
  health: InfrastructureHealth;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const HealthBanner: React.FC<HealthBannerProps> = ({
  health,
  onRefresh,
  isLoading = false,
}) => {

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/20 backdrop-blur-md px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none shadow-md">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-green-500/5 to-transparent pointer-events-none" />

      {/* Left panel: status title and indicator */}
      <div className="flex items-center gap-3">
        <div className="bg-green-500/10 p-2.5 rounded-lg border border-green-500/20 flex-shrink-0">
          <ShieldCheck className="w-5 h-5 text-green-500 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <StatusIndicator status="success" size="sm" />
            <h2 className="text-sm font-semibold text-slate-100 tracking-tight">
              Infrastructure Healthy
            </h2>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            All primary clusters and routing tables operating in normal bounds.
          </p>
        </div>
      </div>

      {/* Middle panels: Metrics (Health score, Active critical alerts) */}
      <div className="flex flex-wrap items-center gap-6 md:gap-8 border-t md:border-t-0 border-slate-800/60 pt-3 md:pt-0">
        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-medium">
            Health Score
          </span>
          <span className="text-base font-bold text-green-400 mt-0.5 block flex items-center gap-1">
            {health.healthScore}%
            <span className="text-[10px] font-normal text-slate-400">nominal</span>
          </span>
        </div>

        <div className="h-8 w-[1px] bg-slate-800 hidden sm:block" />

        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-medium">
            Critical Alerts
          </span>
          <span className={`text-base font-bold mt-0.5 block flex items-center gap-1.5 ${
            health.criticalAlertsCount > 0 ? "text-red-500 animate-pulse" : "text-slate-300"
          }`}>
            {health.criticalAlertsCount > 0 ? (
              <AlertCircle className="w-4 h-4 text-red-500" />
            ) : null}
            {health.criticalAlertsCount}
          </span>
        </div>

        <div className="h-8 w-[1px] bg-slate-800 hidden sm:block" />

        <div className="flex items-center gap-2">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-medium">
              Last Updated
            </span>
            <span className="text-xs text-slate-300 mt-0.5 block font-medium">
              {health.lastUpdated}
            </span>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className={`p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors ${
                isLoading ? "animate-spin text-blue-500" : ""
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
