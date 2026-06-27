import React from "react";
import { ShieldCheck, BookOpen, Layers, Activity, FileCode } from "lucide-react";

interface PreventionCardProps {
  bestPractices: string[];
  infrastructureImprovements: string[];
  monitoringSuggestions: string[];
  codeImprovements: string[];
}

export const PreventionCard: React.FC<PreventionCardProps> = ({
  bestPractices,
  infrastructureImprovements,
  monitoringSuggestions,
  codeImprovements,
}) => {
  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 select-none">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
          Preventive Recommendations
        </span>
      </div>

      {/* Grid of four recommendation types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        {/* 1. Best Practices */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Best Practices</span>
          </div>
          <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
            {bestPractices.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>

        {/* 2. Infrastructure Improvements */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>Infrastructure Updates</span>
          </div>
          <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
            {infrastructureImprovements.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>

        {/* 3. Monitoring Suggestions */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Telemetry & Alarms</span>
          </div>
          <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
            {monitoringSuggestions.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>

        {/* 4. Code Improvements */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            <FileCode className="w-3.5 h-3.5 text-cyan-400" />
            <span>Code Refactorings</span>
          </div>
          <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
            {codeImprovements.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
