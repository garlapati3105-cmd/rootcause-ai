import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronRight, ChevronDown, Sparkles } from "lucide-react";
import { MOCK_ANALYSIS_STEPS } from "../../types/analysis";

interface ProcessingTimelineProps {
  templateId: string;
  onComplete: () => void;
}

export const ProcessingTimeline: React.FC<ProcessingTimelineProps> = ({ templateId, onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({});
  const [startTime] = useState<Date>(new Date());
  
  const stepsData = MOCK_ANALYSIS_STEPS(templateId);
  const totalSteps = stepsData.length;

  // Track timestamps for completed steps
  const [stepTimestamps, setStepTimestamps] = useState<Record<number, string>>({});

  useEffect(() => {
    let timeoutId: any;

    const runStep = (index: number) => {
      if (index >= totalSteps) {
        // All steps completed
        onComplete();
        return;
      }

      const stepDuration = stepsData[index].durationMs;
      
      timeoutId = setTimeout(() => {
        // Record timestamp for the step just completed
        const completedTime = new Date(startTime.getTime() + stepsData.slice(0, index + 1).reduce((acc: number, curr: any) => acc + curr.durationMs, 0));
        const timeStr = completedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + `.${String(completedTime.getMilliseconds()).padStart(3, '0')}`;
        
        setStepTimestamps((prev) => ({ ...prev, [index]: timeStr }));
        setCurrentStepIndex(index + 1);
        
        // Auto-expand current completed step to showcase the logs
        setExpandedSteps((prev) => ({ ...prev, [index]: true }));

        runStep(index + 1);
      }, stepDuration * 3); // Slow down the simulation speed slightly to make it readable/impressive
    };

    runStep(0);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [templateId, totalSteps, startTime, onComplete]);

  const toggleExpand = (index: number) => {
    setExpandedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const progressPercentage = Math.min(Math.round((currentStepIndex / totalSteps) * 100), 100);

  return (
    <div className="glass p-6 md:p-8 rounded-2xl border border-slate-800/85 max-w-2xl mx-auto my-6 space-y-6 select-none shadow-xl">
      {/* Header and Progress Bar */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
              Enterprise AI Reasoning Stream
            </h3>
            <p className="text-[10px] text-slate-500">
              Running autonomous diagnostics trace via Hindsight Memory & cascadeflow
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md border border-blue-500/20">
            {progressPercentage}%
          </span>
        </div>

        {/* Progress bar container */}
        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/60">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400"
            initial={{ width: "0%" }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ ease: "easeInOut" }}
          />
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2 scrollbar-thin">
        {stepsData.map((step: any, idx: number) => {
          const isCompleted = idx < currentStepIndex;
          const isActive = idx === currentStepIndex;
          const isExpanded = !!expandedSteps[idx];
          const timestamp = stepTimestamps[idx];

          return (
            <div
              key={step.step}
              className={`rounded-lg border transition-all duration-300 text-xs ${
                isActive
                  ? "border-blue-500/40 bg-blue-500/5 shadow-md shadow-blue-500/5"
                  : isCompleted
                  ? "border-slate-800/60 bg-slate-950/20"
                  : "border-transparent bg-transparent opacity-40"
              }`}
            >
              {/* Step Title Row */}
              <div
                onClick={() => isCompleted && toggleExpand(idx)}
                className={`flex items-center justify-between p-3 select-none ${
                  isCompleted ? "cursor-pointer hover:bg-slate-900/30" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-green-500" />
                    ) : isActive ? (
                      <span className="relative flex h-3 w-3 mx-1">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                      </span>
                    ) : (
                      <div className="w-3 h-3 rounded-full border border-slate-800 bg-slate-950 ml-1" />
                    )}
                  </div>

                  {/* Title */}
                  <span
                    className={`font-semibold ${
                      isActive ? "text-blue-400 font-bold" : isCompleted ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {step.step}
                  </span>
                </div>

                {/* Right Actions: Timestamp and expand toggle */}
                <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
                  {timestamp && <span className="text-slate-400">{timestamp}</span>}
                  {isCompleted && (
                    <div className="text-slate-400">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                  )}
                </div>
              </div>

              {/* Expandable Log Details */}
              <AnimatePresence initial={false}>
                {isCompleted && isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-slate-900 bg-slate-950/60"
                  >
                    <div className="p-3 pl-10 text-[11px] text-slate-400 font-mono leading-relaxed whitespace-pre-wrap select-text">
                      {step.details}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
