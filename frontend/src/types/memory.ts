export type MemoryEntryType = "deployment" | "config" | "fix" | "outage";

export interface MemoryEntry {
  id: string;
  title: string;
  type: MemoryEntryType;
  description: string;
  timestamp: string;
  impactRating: "low" | "medium" | "high";
}
