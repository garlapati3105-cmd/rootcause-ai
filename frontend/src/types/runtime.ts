export interface ModelUsageData {
  modelName: string;
  requests: number;
  percentage: number;
  cost: number;
}

export interface RuntimeMetrics {
  averageLatency: number; // in milliseconds
  estimatedCost: number; // in USD
  requestsProcessed: number;
  modelUsage: ModelUsageData[];
}
export interface TelemetryPoint {
  timestamp: string;
  cpu: number;
  memory: number;
  errorRate: number;
}
