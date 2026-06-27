import React from "react";
import { Activity, Cpu, DollarSign, Hourglass, Coins, ShieldCheck } from "lucide-react";
import type { RuntimeMetricsMock } from "../../types/analysis";

interface RuntimePanelProps {
  runtime: RuntimeMetricsMock;
}

export const RuntimePanel: React.FC<RuntimePanelProps> = ({ runtime }) => {
  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 relative overflow-hidden select-none">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-600/10 border border-cyan-500/20 text-cyan-400">
            <Activity className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Runtime Intelligence (cascadeflow)
          </span>
        </div>

        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono">
          Model Routed: {runtime.selectedModel}
        </span>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Model & Routing Reason */}
        <div className="space-y-1.5 sm:col-span-2">
          <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
            cascadeflow Router Selection
          </span>
          <div className="flex items-center gap-2 text-slate-200">
            <Cpu className="w-4.5 h-4.5 text-blue-400" />
            <strong className="font-semibold text-xs">{runtime.selectedModel}</strong>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed italic">{runtime.routingReason}</p>
        </div>

        {/* Cost & Tokens */}
        <div className="space-y-3.5 border-t sm:border-t-0 sm:border-l border-slate-850 pt-3 sm:pt-0 sm:pl-4">
          {/* Estimated Cost */}
          <div className="space-y-0.5">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider font-bold flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-cyan-400" />
              Estimated Cost
            </span>
            <span className="text-xs font-bold text-emerald-400 font-mono">{runtime.estimatedCost}</span>
          </div>

          {/* Tokens Used */}
          <div className="space-y-0.5">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider font-bold flex items-center gap-1">
              <Coins className="w-3 h-3 text-cyan-400" />
              Tokens Consumed
            </span>
            <span className="text-xs font-bold text-slate-200 font-mono">{runtime.tokensUsed}</span>
          </div>
        </div>

        {/* Execution details */}
        <div className="space-y-3.5 border-t sm:border-t-0 sm:border-l border-slate-850 pt-3 sm:pt-0 sm:pl-4">
          {/* Latency / Execution Time */}
          <div className="space-y-0.5">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider font-bold flex items-center gap-1">
              <Hourglass className="w-3 h-3 text-cyan-400" />
              Inference Latency
            </span>
            <span className="text-xs font-bold text-slate-200 font-mono">{runtime.latency}</span>
          </div>

          {/* Budget status */}
          <div className="space-y-0.5">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-400" />
              Budget Allocation
            </span>
            <span className="text-xs font-bold text-slate-300 font-semibold">{runtime.budgetStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
