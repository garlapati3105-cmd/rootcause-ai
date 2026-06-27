import React from "react";
import { CheckSquare, Clock } from "lucide-react";

interface ResolutionCardProps {
  steps: string[];
  estimatedResolutionTime: string;
}

export const ResolutionCard: React.FC<ResolutionCardProps> = ({ steps, estimatedResolutionTime }) => {
  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 select-none">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-green-600/10 border border-green-500/20 text-green-400">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Suggested Resolution Steps
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-md font-medium text-slate-400">
          <Clock className="w-3.5 h-3.5 text-green-400" />
          <span>ERT: {estimatedResolutionTime}</span>
        </div>
      </div>

      {/* Resolution Steps Checklists */}
      <div className="space-y-3.5 text-xs text-slate-300">
        {steps.map((step, idx) => (
          <div key={idx} className="flex gap-3 items-start group">
            {/* Number circle badge */}
            <div className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-mono font-bold text-[10px] text-slate-400 group-hover:border-green-500/30 group-hover:bg-green-500/5 transition-all duration-300">
              {idx + 1}
            </div>
            <p className="leading-relaxed pt-0.5 font-medium">{step}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
