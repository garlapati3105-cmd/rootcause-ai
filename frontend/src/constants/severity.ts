

import type { IncidentSeverity } from "../types/incident";

export interface SeverityConfig {
  label: string;
  colorClass: string; // Tailwind class combination
  dotColorClass: string;
  borderColorClass: string;
  textColorClass: string;
  bgColorClass: string;
  iconName: "ShieldAlert" | "AlertTriangle" | "Info" | "AlertCircle";
}

export const SEVERITY_CONFIGS: Record<IncidentSeverity, SeverityConfig> = {
  critical: {
    label: "Critical",
    colorClass: "text-red-400 bg-red-500/10 border-red-500/30",
    dotColorClass: "bg-red-500",
    borderColorClass: "border-red-500/30",
    textColorClass: "text-red-400",
    bgColorClass: "bg-red-500/10",
    iconName: "ShieldAlert",
  },
  high: {
    label: "High",
    colorClass: "text-orange-400 bg-orange-500/10 border-orange-500/30",
    dotColorClass: "bg-orange-500",
    borderColorClass: "border-orange-500/30",
    textColorClass: "text-orange-400",
    bgColorClass: "bg-orange-500/10",
    iconName: "AlertTriangle",
  },
  medium: {
    label: "Medium",
    colorClass: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
    dotColorClass: "bg-yellow-500",
    borderColorClass: "border-yellow-500/30",
    textColorClass: "text-yellow-400",
    bgColorClass: "bg-yellow-500/10",
    iconName: "AlertCircle",
  },
  low: {
    label: "Low",
    colorClass: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    dotColorClass: "bg-blue-400",
    borderColorClass: "border-blue-500/30",
    textColorClass: "text-blue-400",
    bgColorClass: "bg-blue-500/10",
    iconName: "Info",
  },
};
