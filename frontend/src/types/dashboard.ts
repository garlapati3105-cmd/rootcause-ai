

import type { IncidentSeverity } from "./incident";

export interface StatCardData {
  title: string;
  value: string | number;
  change: number; // percentage change, e.g. +12 or -5
  timeframe: string; // e.g. "vs yesterday"
  status: "up" | "down" | "neutral";
  iconName: string;
}

export interface IncidentTrendPoint {
  date: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
}

export interface SeverityDistributionPoint {
  name: IncidentSeverity;
  value: number;
  color: string;
}

export interface AIInsight {
  recurringIncident: string;
  predictedRootCause: string;
  mitigationRecommendation: string;
  confidenceScore: number; // e.g. 94 (percentage)
  estimatedTimeSaved: string; // e.g. "3.5 hrs"
  occurrenceCount: number;
}

export interface InfrastructureHealth {
  status: "healthy" | "degraded" | "outage";
  healthScore: number; // percentage, e.g. 98.4
  criticalAlertsCount: number;
  lastUpdated: string; // "Just now" or date string
}

export interface QuickAction {
  title: string;
  description: string;
  iconName: string;
  actionId: string;
}
