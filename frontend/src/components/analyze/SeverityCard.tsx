import React from "react";
import { AlertOctagon, ShieldAlert, BadgeInfo } from "lucide-react";
import { Badge } from "../ui/Badge";

interface SeverityCardProps {
  level: "critical" | "high" | "medium" | "low";
  businessImpact: string;
  affectedServices: string[];
  estimatedDowntime: string;
}

export const SeverityCard: React.FC<SeverityCardProps> = ({
  level,
  businessImpact,
  affectedServices,
  estimatedDowntime,
}) => {
  const getBadgeVariant = (lvl: string) => {
    switch (lvl) {
      case "critical":
        return "critical";
      case "high":
        return "warning";
      case "medium":
        return "info";
      default:
        return "neutral";
    }
  };

  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 select-none">
      {/* Card Header */}
      <div className="border-b border-slate-800/80 pb-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-red-600/10 border border-red-500/20 text-red-400">
            <AlertOctagon className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Severity & Impact Assessment
          </span>
        </div>
        <Badge variant={getBadgeVariant(level)} size="sm" className="font-bold uppercase">
          {level}
        </Badge>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        {/* Business Impact */}
        <div className="sm:col-span-2 space-y-1.5">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <BadgeInfo className="w-3.5 h-3.5 text-blue-400" />
            <span>Business Impact</span>
          </div>
          <p className="text-slate-300 leading-relaxed font-normal">{businessImpact}</p>
        </div>

        {/* Technical metrics column */}
        <div className="space-y-4 border-t sm:border-t-0 sm:border-l border-slate-850 pt-4 sm:pt-0 sm:pl-4">
          {/* Affected Services */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
              Affected Services
            </span>
            <div className="flex flex-wrap gap-1">
              {affectedServices.map((srv) => (
                <span
                  key={srv}
                  className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800/60 font-mono text-[10px] text-slate-300"
                >
                  {srv}
                </span>
              ))}
            </div>
          </div>

          {/* Estimated Downtime */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
              Estimated Downtime
            </span>
            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>{estimatedDowntime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
