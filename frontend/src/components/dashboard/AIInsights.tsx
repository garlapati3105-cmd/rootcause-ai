import { Brain, Clock, Target, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";
import type { AIInsight } from "../../types/dashboard";
import { useToast } from "../ui/Toast";
import { Button } from "../ui/Button";

export interface AIInsightsProps {
  insight: AIInsight;
  onDeployFix?: () => void;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ insight, onDeployFix }) => {
  const { toast } = useToast();

  const handleFixDeployment = () => {
    if (onDeployFix) {
      onDeployFix();
    } else {
      toast(
        "Deploying Autopilot Fix...",
        "Connection limits are being re-routed via PgBouncer cluster pools.",
        "success"
      );
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl glass-premium p-6 md:p-8 select-none">
      {/* Background visual graphics */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-600/10 via-indigo-600/5 to-transparent pointer-events-none rounded-full blur-3xl -translate-y-12 translate-x-12" />

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-500/20 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] uppercase tracking-wider font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/25">
                Autopilot Engine v1.5
              </span>
              <span className="flex items-center gap-1 text-[10px] text-indigo-300">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Active Analysis
              </span>
            </div>
            <h2 className="text-sm font-bold text-slate-100 mt-1">
              AI Incident Diagnostic Insights (Hero Recommendation)
            </h2>
          </div>
        </div>

        {/* Diagnostic Stats (Confidence, Time Saved) */}
        <div className="flex items-center gap-4">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 flex flex-col items-center">
            <span className="text-[9px] text-slate-500 uppercase font-bold">Confidence</span>
            <span className="text-xs font-bold text-blue-400 mt-0.5 flex items-center gap-1">
              <Target className="w-3.5 h-3.5" />
              {insight.confidenceScore}%
            </span>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 flex flex-col items-center">
            <span className="text-[9px] text-slate-500 uppercase font-bold">Est. Time Saved</span>
            <span className="text-xs font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {insight.estimatedTimeSaved}
            </span>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Left Side: Incident & Occurrence */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block">
              Most Recurring Incident
            </span>
            <div className="flex items-start gap-2.5 mt-1.5">
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-slate-200">{insight.recurringIncident}</h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  Occurred <strong className="text-red-400">{insight.occurrenceCount} times</strong> across production pods in the last 24 hours.
                </p>
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-slate-800/80" />

          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block">
              Predicted Root Cause
            </span>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 font-mono text-[11px]">
              {insight.predictedRootCause}
            </p>
          </div>
        </div>

        {/* Right Side: Recommendation & Call to Action */}
        <div className="flex flex-col justify-between bg-slate-900/35 border border-slate-800/80 rounded-xl p-5 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />
          
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block">
              Suggested Preventive Action
            </span>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              {insight.mitigationRecommendation}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col gap-2">
            <Button
              onClick={handleFixDeployment}
              className="w-full flex items-center justify-center gap-1.5 text-xs py-2 bg-blue-600 hover:bg-blue-700"
            >
              <span>Deploy Recommended Fix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
            <span className="text-[9px] text-slate-500 text-center block">
              Validates connections before deploying to cluster
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
