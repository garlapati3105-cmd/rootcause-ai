

import type { IncidentStatus } from "../types/incident";

export interface StatusConfig {
  label: string;
  colorClass: string;
  dotColorClass: string;
  bgColorClass: string;
  textColorClass: string;
}

export const STATUS_CONFIGS: Record<IncidentStatus, StatusConfig> = {
  open: {
    label: "Open",
    colorClass: "text-rose-400 bg-rose-500/10 border-rose-500/30",
    dotColorClass: "bg-rose-500",
    bgColorClass: "bg-rose-500/10",
    textColorClass: "text-rose-400",
  },
  investigating: {
    label: "Investigating",
    colorClass: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    dotColorClass: "bg-amber-500",
    bgColorClass: "bg-amber-500/10",
    textColorClass: "text-amber-400",
  },
  resolved: {
    label: "Resolved",
    colorClass: "text-green-400 bg-green-500/10 border-green-500/30",
    dotColorClass: "bg-green-500",
    bgColorClass: "bg-green-500/10",
    textColorClass: "text-green-400",
  },
};
