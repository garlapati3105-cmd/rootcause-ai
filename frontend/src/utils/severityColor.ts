
import type { IncidentSeverity } from "../types/incident";
import { SEVERITY_CONFIGS } from "../constants/severity";

/**
 * Returns Tailwind class combinations for background, text, border, or dot.
 */
export function getSeverityStyle(severity: IncidentSeverity): string {
  return SEVERITY_CONFIGS[severity]?.colorClass || "";
}

export function getSeverityDotClass(severity: IncidentSeverity): string {
  return SEVERITY_CONFIGS[severity]?.dotColorClass || "";
}

export function getSeverityBgClass(severity: IncidentSeverity): string {
  return SEVERITY_CONFIGS[severity]?.bgColorClass || "";
}

export function getSeverityTextClass(severity: IncidentSeverity): string {
  return SEVERITY_CONFIGS[severity]?.textColorClass || "";
}
