import React from "react";
import { ShieldAlert, Server, Network, Tag } from "lucide-react";

interface IncidentFormProps {
  title: string;
  setTitle: (val: string) => void;
  service: string;
  setService: (val: string) => void;
  environment: "Production" | "Staging" | "Development";
  setEnvironment: (val: "Production" | "Staging" | "Development") => void;
  severity: "critical" | "high" | "medium" | "low";
  setSeverity: (val: "critical" | "high" | "medium" | "low") => void;
  selectedTags: string[];
  setSelectedTags: (val: string[]) => void;
}

const AVAILABLE_TAGS = ["Database", "Redis", "API", "Authentication", "Networking", "Kubernetes", "Frontend", "Queue"];

export const IncidentForm: React.FC<IncidentFormProps> = ({
  title,
  setTitle,
  service,
  setService,
  environment,
  setEnvironment,
  severity,
  setSeverity,
  selectedTags,
  setSelectedTags,
}) => {
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const severities: { value: "critical" | "high" | "medium" | "low"; label: string; color: string }[] = [
    { value: "critical", label: "Critical", color: "bg-red-500/10 border-red-500/30 text-red-400 checked:bg-red-600" },
    { value: "high", label: "High", color: "bg-amber-500/10 border-amber-500/30 text-amber-400 checked:bg-amber-600" },
    { value: "medium", label: "Medium", color: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400 checked:bg-yellow-600" },
    { value: "low", label: "Low", color: "bg-green-500/10 border-green-500/30 text-green-400 checked:bg-green-600" },
  ];

  return (
    <div className="space-y-4 text-xs">
      {/* 1. Incident Title */}
      <div className="space-y-1.5">
        <label className="font-bold text-slate-300 uppercase tracking-wider block">
          Incident Title
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Database Connection Pool Exhaustion"
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-100 placeholder-slate-600 transition-colors"
          />
        </div>
      </div>

      {/* 2. Service & Environment Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Service Name */}
        <div className="space-y-1.5">
          <label className="font-bold text-slate-300 uppercase tracking-wider block">
            Service Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Server className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. billing-service"
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-100 placeholder-slate-600 transition-colors"
            />
          </div>
        </div>

        {/* Environment */}
        <div className="space-y-1.5">
          <label className="font-bold text-slate-300 uppercase tracking-wider block">
            Environment
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Network className="w-4 h-4" />
            </div>
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as any)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-200 select-none cursor-pointer appearance-none transition-colors"
            >
              <option value="Production" className="bg-slate-900 text-slate-100">Production</option>
              <option value="Staging" className="bg-slate-900 text-slate-100">Staging</option>
              <option value="Development" className="bg-slate-900 text-slate-100">Development</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Severity Selectors */}
      <div className="space-y-1.5 select-none">
        <label className="font-bold text-slate-300 uppercase tracking-wider block">
          Incident Severity
        </label>
        <div className="grid grid-cols-4 gap-2">
          {severities.map((item) => {
            const isSelected = severity === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setSeverity(item.value)}
                className={`py-2 px-3 rounded-lg border text-center font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? item.value === "critical"
                      ? "bg-red-500/25 border-red-500 text-red-300 font-bold shadow-lg shadow-red-500/5"
                      : item.value === "high"
                      ? "bg-amber-500/25 border-amber-500 text-amber-300 font-bold shadow-lg shadow-amber-500/5"
                      : item.value === "medium"
                      ? "bg-yellow-500/25 border-yellow-500 text-yellow-300 font-bold shadow-lg shadow-yellow-500/5"
                      : "bg-green-500/25 border-green-500 text-green-300 font-bold shadow-lg shadow-green-500/5"
                    : "border-slate-800/80 bg-slate-950/20 hover:border-slate-700/80 text-slate-400 hover:text-slate-200"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Tags Multi-select */}
      <div className="space-y-2 select-none">
        <div className="flex items-center gap-1">
          <Tag className="w-3.5 h-3.5 text-slate-500" />
          <label className="font-bold text-slate-300 uppercase tracking-wider block">
            Tags (Multi-select)
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {AVAILABLE_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-blue-600/20 border-blue-500 text-blue-400"
                    : "bg-slate-950/30 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700/80"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
