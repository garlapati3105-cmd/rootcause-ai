import React from "react";
import { Sparkles } from "lucide-react";
import { ConfidenceGauge } from "./ConfidenceGauge";

interface RootCauseCardProps {
  primaryCause: string;
  explanation: string;
  confidence: number;
}

export const RootCauseCard: React.FC<RootCauseCardProps> = ({ primaryCause, explanation, confidence }) => {
  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md relative overflow-hidden group select-none">
      {/* Decorative top gradient border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400" />
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        {/* Left Side: Text Details */}
        <div className="md:col-span-3 space-y-3.5 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
              AI Primary Diagnostic
            </span>
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Sparkles className="w-2.5 h-2.5 animate-spin-slow" />
              Verified Core Anomaly
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-100 leading-snug tracking-tight">
            {primaryCause}
          </h3>

          <p className="text-slate-300 leading-relaxed font-normal">
            {explanation}
          </p>
        </div>

        {/* Right Side: Confidence Circular Gauge */}
        <div className="flex flex-col items-center justify-center md:col-span-1 border-t md:border-t-0 md:border-l border-slate-850 pt-5 md:pt-0 md:pl-6">
          <ConfidenceGauge percentage={confidence} />
        </div>
      </div>
    </div>
  );
};
