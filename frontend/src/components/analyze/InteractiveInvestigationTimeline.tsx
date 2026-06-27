import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Play, Database, Cpu, Search, CheckCircle, Eye, HardDrive, Clock } from "lucide-react";
import type { InteractiveTimelineNode } from "../../types/analysis";

interface InteractiveInvestigationTimelineProps {
  nodes: InteractiveTimelineNode[];
}

export const InteractiveInvestigationTimeline: React.FC<InteractiveInvestigationTimelineProps> = ({ nodes }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(1); // Default expand the AI analysis start node

  const getNodeIcon = (stage: string) => {
    switch (stage.toLowerCase()) {
      case "incident detected":
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      case "ai analysis started":
        return <Play className="w-4 h-4 text-blue-400" />;
      case "historical memory retrieved":
        return <Database className="w-4 h-4 text-purple-400" />;
      case "runtime intelligence decision":
        return <Cpu className="w-4 h-4 text-cyan-400" />;
      case "root cause identified":
        return <Search className="w-4 h-4 text-amber-400" />;
      case "resolution generated":
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "engineer review":
        return <Eye className="w-4 h-4 text-orange-400" />;
      default:
        return <HardDrive className="w-4 h-4 text-emerald-400" />;
    }
  };

  const getNodeBg = (stage: string, isActive: boolean) => {
    if (!isActive) return "bg-slate-900 border-slate-800 text-slate-500";
    switch (stage.toLowerCase()) {
      case "incident detected":
        return "bg-red-500/10 border-red-500/30 text-red-400";
      case "ai analysis started":
        return "bg-blue-500/10 border-blue-500/30 text-blue-400";
      case "historical memory retrieved":
        return "bg-purple-500/10 border-purple-500/30 text-purple-400";
      case "runtime intelligence decision":
        return "bg-cyan-500/10 border-cyan-500/30 text-cyan-400";
      case "root cause identified":
        return "bg-amber-500/10 border-amber-500/30 text-amber-400";
      case "resolution generated":
        return "bg-green-500/10 border-green-500/30 text-green-400";
      case "engineer review":
        return "bg-orange-500/10 border-orange-500/30 text-orange-400";
      default:
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
    }
  };

  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 select-none">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
          <Clock className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-200">Investigation Lifecycle Audit Trail</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Click steps to audit AI telemetry and model orchestration decisions</p>
        </div>
      </div>

      {/* Timeline nodes list */}
      <div className="relative pl-6 space-y-3.5 text-xs">
        {/* Continuous Connecting Line */}
        <div className="absolute left-3 top-2.5 bottom-2.5 w-0.5 bg-gradient-to-b from-red-500/50 via-blue-500/50 via-purple-500/50 via-amber-500/50 via-green-500/50 to-emerald-500/50" />

        {nodes.map((node, idx) => {
          const isExpanded = expandedIndex === idx;
          const nodeIcon = getNodeIcon(node.stage);
          const nodeBg = getNodeBg(node.stage, isExpanded);

          return (
            <div key={idx} className="relative space-y-1.5">
              {/* Timeline Indicator Badge */}
              <div
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-all duration-300 shadow-md ${nodeBg}`}
              >
                {nodeIcon}
              </div>

              {/* Node Title Header */}
              <div
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="flex items-center justify-between cursor-pointer hover:bg-slate-900/30 py-0.5 px-2 rounded-lg transition-colors select-none"
              >
                <span
                  className={`font-semibold text-xs transition-colors ${
                    isExpanded ? "text-slate-100 font-bold" : "text-slate-400"
                  }`}
                >
                  {node.stage}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{node.timestamp}</span>
              </div>

              {/* Expandable detail box */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden bg-slate-950/40 rounded-lg border border-slate-900 mx-2"
                  >
                    <div className="p-3 space-y-2 text-[11px] leading-relaxed text-slate-400">
                      <p className="text-slate-300">{node.notes}</p>

                      {/* Diagnostic details grid */}
                      {(node.modelUsed || node.duration || node.confidence || node.memoryRef || node.runtimeDecision) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-900 text-[10px] font-mono">
                          {node.modelUsed && (
                            <div className="flex gap-2">
                              <span className="text-slate-600">Model:</span>
                              <span className="text-slate-300">{node.modelUsed}</span>
                            </div>
                          )}
                          {node.duration && (
                            <div className="flex gap-2">
                              <span className="text-slate-600">Duration:</span>
                              <span className="text-slate-300">{node.duration}</span>
                            </div>
                          )}
                          {node.confidence && (
                            <div className="flex gap-2">
                              <span className="text-slate-600">Confidence:</span>
                              <span className="text-blue-400">{node.confidence}</span>
                            </div>
                          )}
                          {node.memoryRef && (
                            <div className="flex gap-2">
                              <span className="text-slate-600">Memory Ref:</span>
                              <span className="text-purple-400">{node.memoryRef}</span>
                            </div>
                          )}
                          {node.runtimeDecision && (
                            <div className="col-span-1 sm:col-span-2 flex gap-2">
                              <span className="text-slate-600 flex-shrink-0">Runtime Route:</span>
                              <span className="text-cyan-400">{node.runtimeDecision}</span>
                            </div>
                          )}
                        </div>
                      )}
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
