import React from "react";
import { HelpCircle, ShieldCheck, BarChart3, Database, Workflow } from "lucide-react";
import type { ExplainabilityEvidence } from "../../types/analysis";

interface ExplainabilityPanelProps {
  whyReasons: string[];
  evidence: ExplainabilityEvidence[];
}

export const ExplainabilityPanel: React.FC<ExplainabilityPanelProps> = ({ whyReasons, evidence }) => {
  const getSourceIcon = (source: string) => {
    switch (source.toLowerCase()) {
      case "stack trace":
        return <HelpCircle className="w-3.5 h-3.5 text-blue-400" />;
      case "historical memory":
        return <Database className="w-3.5 h-3.5 text-purple-400" />;
      case "runtime metrics":
        return <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Workflow className="w-3.5 h-3.5 text-cyan-400" />;
    }
  };

  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-5 select-none">
      {/* Panel Header */}
      <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-200">Why This Recommendation?</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Explaining the AI diagnosis and model routing pathways</p>
        </div>
      </div>

      {/* Grid: Reasoning List & Evidence Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Left Column: Why Reasons */}
        <div className="space-y-3">
          <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
            AI Reasoning Trails
          </h4>
          <ul className="space-y-2.5">
            {whyReasons.map((reason, idx) => (
              <li key={idx} className="flex gap-2.5 items-start text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed">{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Evidence Used */}
        <div className="space-y-3">
          <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
            Evidence Used & Diagnostic Weights
          </h4>
          <div className="space-y-3.5">
            {evidence.map((item) => (
              <div key={item.source} className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center gap-2 text-slate-400">
                    {getSourceIcon(item.source)}
                    <span className="font-semibold">{item.source}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-200">{item.score}%</span>
                </div>
                {/* Confidence Bar */}
                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
