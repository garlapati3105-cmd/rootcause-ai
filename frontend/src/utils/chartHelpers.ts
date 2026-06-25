/**
 * Formats date label on X Axis of Charts.
 * Example: "2026-06-01" -> "Jun 01"
 */
export function formatChartDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}
