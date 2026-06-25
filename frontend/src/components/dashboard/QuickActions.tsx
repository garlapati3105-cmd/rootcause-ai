import React from "react";
import { ShieldAlert, UploadCloud, History, ChevronRight } from "lucide-react";
import { useTheme } from "../../providers/ThemeProvider";

export interface QuickActionsProps {
  onActionClick?: (actionId: string) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onActionClick }) => {
  const { theme } = useTheme();

  const actions = [
    {
      id: "analyze",
      title: "Analyze Incident",
      description: "Trigger AI incident diagnostic report using persistent memory context.",
      icon: <ShieldAlert className="w-5 h-5 text-blue-500" />,
      tag: "AI Powered",
    },
    {
      id: "import-logs",
      title: "Import Telemetry Logs",
      description: "Upload local JSON telemetry outputs or query historical syslog streams.",
      icon: <UploadCloud className="w-5 h-5 text-indigo-500" />,
      tag: "JSON/Syslog",
    },
    {
      id: "history",
      title: "View Incident History",
      description: "Review resolved issues database, diagnostic steps, and MTTR records.",
      icon: <History className="w-5 h-5 text-emerald-500" />,
      tag: "Audit Log",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
      {actions.map((act) => (
        <button
          key={act.id}
          onClick={() => onActionClick && onActionClick(act.id)}
          className={`flex flex-col text-left p-5 rounded-xl border transition-all duration-300 relative group overflow-hidden ${
            theme === "light"
              ? "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
              : "bg-slate-900/25 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700/60"
          }`}
        >
          {/* Card Border glow on hover */}
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

          {/* Header Row */}
          <div className="flex items-center justify-between w-full">
            <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/40 group-hover:bg-slate-800 transition-colors">
              {act.icon}
            </div>
            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500 bg-slate-900/40 px-2 py-0.5 rounded border border-slate-800/80">
              {act.tag}
            </span>
          </div>

          {/* Text Info */}
          <h3 className="text-xs font-bold text-slate-100 mt-4 group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
            {act.title}
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-4px] group-hover:translate-x-0 duration-200" />
          </h3>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
            {act.description}
          </p>
        </button>
      ))}
    </div>
  );
};
