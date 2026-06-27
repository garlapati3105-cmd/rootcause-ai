import React from "react";
import { Brain, History, HeartHandshake, User, Clock, FileText, CheckCircle2 } from "lucide-react";
import type { HindsightMatch } from "../../types/analysis";

interface HindsightPanelProps {
  hindsight: HindsightMatch;
}

export const HindsightPanel: React.FC<HindsightPanelProps> = ({ hindsight }) => {
  if (!hindsight.similarIncidentFound) {
    return (
      <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md flex items-center justify-center text-center py-8 select-none">
        <div className="space-y-2">
          <div className="w-10 h-10 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <Brain className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-400">No Similar Incident Located</h4>
          <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-relaxed">
            Hindsight Memory searched the vector indexes but found zero past outages matching this error pattern.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 relative overflow-hidden select-none">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-600/10 border border-purple-500/20 text-purple-400">
            <Brain className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Hindsight Memory Matching
          </span>
        </div>

        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono">
          {hindsight.similarityScore}% Similar
        </span>
      </div>

      {/* Timeline Layout */}
      <div className="relative pl-6 space-y-4 text-xs">
        {/* Connection line */}
        <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-slate-800" />

        {/* Node 1: Historical Event Details */}
        <div className="relative">
          <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <History className="w-3.5 h-3.5" />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-200">
                Similar Incident Found: {hindsight.incidentId}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">{hindsight.occurred}</span>
            </div>
            <div className="bg-slate-950/30 p-2.5 rounded-lg border border-slate-900 mt-1.5 space-y-2">
              <div>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
                  Previous Root Cause
                </span>
                <p className="text-slate-350 mt-0.5">{hindsight.previousRootCause}</p>
              </div>
              <div className="border-t border-slate-900 pt-1.5">
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">
                  Previous Resolution
                </span>
                <p className="text-slate-350 mt-0.5">{hindsight.previousResolution}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Node 2: Lessons Learned */}
        <div className="relative">
          <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <FileText className="w-3.5 h-3.5" />
          </div>

          <div className="space-y-1">
            <span className="font-bold text-slate-200">Lessons Learned</span>
            <p className="text-slate-300 bg-slate-950/30 p-2.5 rounded-lg border border-slate-900 leading-relaxed font-normal mt-1 block">
              {hindsight.lessonsLearned}
            </p>
          </div>
        </div>

        {/* Node 3: Resolution Team & Time Telemetry */}
        <div className="relative">
          <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <HeartHandshake className="w-3.5 h-3.5" />
          </div>

          <div className="grid grid-cols-3 gap-4 bg-slate-950/20 p-2.5 rounded-lg border border-slate-900/60 text-[10px] font-mono">
            {/* Resolved By */}
            <div className="space-y-0.5">
              <span className="text-slate-500 flex items-center gap-1 text-[9px] uppercase tracking-wider font-semibold">
                <User className="w-3 h-3 text-purple-400" />
                Resolved By
              </span>
              <span className="text-slate-300 font-semibold">{hindsight.resolvedBy}</span>
            </div>

            {/* Recovery Time */}
            <div className="space-y-0.5">
              <span className="text-slate-500 flex items-center gap-1 text-[9px] uppercase tracking-wider font-semibold">
                <Clock className="w-3 h-3 text-purple-400" />
                Recovery Time
              </span>
              <span className="text-slate-300 font-semibold">{hindsight.recoveryTime}</span>
            </div>

            {/* Verification Status */}
            <div className="space-y-0.5">
              <span className="text-slate-500 flex items-center gap-1 text-[9px] uppercase tracking-wider font-semibold">
                <CheckCircle2 className="w-3 h-3 text-purple-400" />
                Verification
              </span>
              <span className="text-emerald-400 font-bold">Verified Fix</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
