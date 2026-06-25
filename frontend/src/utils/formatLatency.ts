/**
 * Formats API latency numbers nicely.
 * If >= 1000, formats as seconds (e.g. 1.24s). Otherwise, ms (e.g. 235ms).
 */
export function formatLatency(latencyMs: number): string {
  if (latencyMs < 1000) {
    return `${Math.round(latencyMs)}ms`;
  }
  const seconds = latencyMs / 1000;
  return `${seconds.toFixed(2)}s`;
}
