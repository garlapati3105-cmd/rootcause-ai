import React from "react";
import { Sparkles, Database, RefreshCw, Cpu, Code, ShieldAlert } from "lucide-react";
import { INCIDENT_TEMPLATES } from "../../constants/incidentTemplates";
import type { IncidentTemplate } from "../../constants/incidentTemplates";

interface SampleTemplatesProps {
  onSelect: (template: IncidentTemplate) => void;
  selectedId?: string;
}

export const SampleTemplates: React.FC<SampleTemplatesProps> = ({ onSelect, selectedId }) => {
  const getIcon = (id: string) => {
    switch (id) {
      case "db-timeout":
        return <Database className="w-3.5 h-3.5" />;
      case "redis-oom":
        return <RefreshCw className="w-3.5 h-3.5" />;
      case "k8s-crash":
        return <Cpu className="w-3.5 h-3.5" />;
      case "api-500":
        return <Code className="w-3.5 h-3.5" />;
      default:
        return <ShieldAlert className="w-3.5 h-3.5" />;
    }
  };

  const getColor = (id: string, isSelected: boolean) => {
    if (isSelected) {
      return "border-blue-500 bg-blue-500/10 text-blue-400 shadow-md shadow-blue-500/5";
    }
    switch (id) {
      case "db-timeout":
        return "border-red-500/20 hover:border-red-500/40 hover:bg-red-500/5 text-slate-300";
      case "redis-oom":
        return "border-amber-500/20 hover:border-amber-500/40 hover:bg-amber-500/5 text-slate-300";
      case "k8s-crash":
        return "border-purple-500/20 hover:border-purple-500/40 hover:bg-purple-500/5 text-slate-300";
      case "api-500":
        return "border-cyan-500/20 hover:border-cyan-500/40 hover:bg-cyan-500/5 text-slate-300";
      default:
        return "border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 text-slate-300";
    }
  };

  return (
    <div className="space-y-2 select-none">
      <div className="flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-blue-500" />
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Sample Incident Templates
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {INCIDENT_TEMPLATES.map((tmpl) => {
          const isSelected = tmpl.id === selectedId;
          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onSelect(tmpl)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 cursor-pointer ${getColor(
                tmpl.id,
                isSelected
              )}`}
            >
              {getIcon(tmpl.id)}
              <span>{tmpl.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
