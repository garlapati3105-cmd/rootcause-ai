import React, { useState } from "react";
import * as Icons from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMemoryEntries } from "../hooks/useApi";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { useToast } from "../components/ui/Toast";
import type { BackendMemoryEntry } from "../services/api";

const SimilarityBar: React.FC<{ score: number }> = ({ score }) => {
  const pct = Math.min(100, Math.max(0, score));
  const color = pct >= 90 ? "bg-green-500" : pct >= 75 ? "bg-amber-500" : "bg-blue-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-bold tabular-nums min-w-[36px] text-right ${pct >= 90 ? "text-green-400" : pct >= 75 ? "text-amber-400" : "text-blue-400"}`}>
        {pct}%
      </span>
    </div>
  );
};

const MemoryCard: React.FC<{ entry: BackendMemoryEntry; index: number }> = ({ entry, index }) => {
  const [expanded, setExpanded] = useState(false);
  const similarityPct = Math.round(entry.similarity);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="glass rounded-xl border border-slate-800/80 shadow-md overflow-hidden"
    >
      {/* Card header */}
      <button
        type="button"
        onClick={() => setExpanded((p) => !p)}
        className="w-full text-left p-4 hover:bg-slate-900/30 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                {entry.incident_id}
              </span>
              <Badge variant={similarityPct >= 90 ? "success" : similarityPct >= 75 ? "warning" : "primary"}>
                <Icons.Zap className="w-2.5 h-2.5" />
                <span>{similarityPct}% Match</span>
              </Badge>
            </div>

            <p className="text-xs text-slate-200 font-semibold leading-snug line-clamp-2">
              {entry.previous_root_cause}
            </p>

            <div className="mt-2">
              <SimilarityBar score={entry.similarity} />
            </div>
          </div>

          <div className="flex-shrink-0 flex flex-col items-end gap-1">
            <Icons.ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            />
            {entry.occurred && (
              <span className="text-[9px] text-slate-500 whitespace-nowrap">{entry.occurred}</span>
            )}
          </div>
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-slate-800/60 overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {/* Previous resolution */}
              <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-lg">
                <span className="text-[9px] text-blue-400 font-bold uppercase tracking-wider block mb-1">
                  Previous Resolution
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed">{entry.previous_resolution}</p>
              </div>

              {/* Lessons learned */}
              <div className="p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-lg">
                <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">
                  Lessons Learned
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed">{entry.lessons_learned}</p>
              </div>

              {/* Metadata row */}
              <div className="flex flex-wrap gap-3 text-[10px] text-slate-500">
                {entry.resolved_by && (
                  <span className="flex items-center gap-1">
                    <Icons.User className="w-3 h-3" />
                    {entry.resolved_by}
                  </span>
                )}
                {entry.recovery_time && (
                  <span className="flex items-center gap-1">
                    <Icons.Clock className="w-3 h-3" />
                    Recovery: {entry.recovery_time}
                  </span>
                )}
                {entry.occurred && (
                  <span className="flex items-center gap-1">
                    <Icons.Calendar className="w-3 h-3" />
                    {entry.occurred}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const Memory: React.FC = () => {
  const { toast } = useToast();
  const { entries, loading, error, refresh } = useMemoryEntries();
  const [searchTerm, setSearchTerm] = useState("");

  const handleRefresh = () => {
    refresh();
    toast("Memory Refreshed", "Fetched latest Hindsight memory entries.", "success");
  };

  const filtered = entries.filter((e) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      e.incident_id.toLowerCase().includes(term) ||
      e.previous_root_cause.toLowerCase().includes(term) ||
      e.previous_resolution.toLowerCase().includes(term) ||
      e.lessons_learned.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.Brain className="w-4 h-4 text-purple-500" />
            Hindsight Memory Timeline
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            {loading
              ? "Querying Hindsight memory vectors..."
              : error
              ? `⚠ Backend unavailable: ${error}`
              : `${entries.length} memory entries indexed • ${filtered.length} matching filters`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 focus-within:border-purple-500/50 transition-colors">
            <Icons.Search className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search memory..."
              className="bg-transparent text-slate-200 text-xs w-36 focus:outline-none placeholder-slate-500"
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="text-[11px] h-8 border border-slate-700/60"
          >
            <Icons.RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-purple-500" : ""}`} />
            <span>Sync Memory</span>
          </Button>
        </div>
      </div>

      {/* Stats row */}
      {!loading && !error && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Entries", value: entries.length, color: "text-purple-400" },
            { label: "High Similarity (≥90%)", value: entries.filter((e) => e.similarity >= 90).length, color: "text-green-400" },
            { label: "Avg Similarity", value: entries.length ? `${Math.round(entries.reduce((s, e) => s + e.similarity, 0) / entries.length)}%` : "—", color: "text-blue-400" },
          ].map((s) => (
            <div key={s.label} className="glass p-4 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block">{s.label}</span>
              <span className={`text-2xl font-bold mt-1.5 block ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-900/40 rounded-xl border border-slate-800/60" />
          ))}
        </div>
      ) : error ? (
        <div className="glass p-8 rounded-2xl border border-red-900/40 text-center space-y-4">
          <Icons.AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">Backend Unavailable</h3>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleRefresh}>
            Retry Connection
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass p-12 rounded-2xl border border-slate-800/60 text-center">
          <Icons.Brain className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-400">No memory entries match your search.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry, i) => (
            <MemoryCard key={entry.id} entry={entry} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};
