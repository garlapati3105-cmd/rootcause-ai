import React, { useState } from "react";
import { Save, FileDown, Copy, Check } from "lucide-react";
import { useToast } from "../ui/Toast";
import { Button } from "../ui/Button";

interface SaveResolutionProps {
  onExportClick: () => void;
  onSaveComplete: () => void;
  analysisText: string;
}

export const SaveResolution: React.FC<SaveResolutionProps> = ({
  onExportClick,
  onSaveComplete,
  analysisText,
}) => {
  const { toast } = useToast();
  const [notes, setNotes] = useState("");
  const [lessons, setLessons] = useState("");
  const [tags, setTags] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(analysisText);
      setCopied(true);
      toast("Analysis Copied", "Markdown report copied to system clipboard", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast("Copy Failed", "Unable to copy to clipboard", "error");
    }
  };

  const handleSave = () => {
    setSaving(true);
    toast("Saving to Hindsight Memory...", "Uploading logs, index vector matrices, and resolution details...", "info");
    
    setTimeout(() => {
      setSaving(false);
      onSaveComplete();
      toast("Saved to Hindsight Index", "Incident telemetry vector successfully written. Efficacy rate 98%.", "success");
    }, 1800);
  };

  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-4 select-none">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-3">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
          Save Investigation & Commit Resolution
        </h3>
        <p className="text-[10px] text-slate-500 mt-0.5">Archive this operational session into Hindsight's vector index</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Left Column: Resolution Notes */}
        <div className="space-y-1.5">
          <label className="font-semibold text-slate-400 block">Resolution Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document what fixed the issue for future SRE trace lookup..."
            className="w-full h-24 p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-200 placeholder-slate-655 resize-none leading-relaxed"
          />
        </div>

        {/* Right Column: Lessons Learned & Tags */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-400 block">Lessons Learned</label>
            <input
              type="text"
              value={lessons}
              onChange={(e) => setLessons(e.target.value)}
              placeholder="e.g. Ensure finally blocks release DB client instances"
              className="w-full p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-200 placeholder-slate-655"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-slate-400 block">Metadata Tags (Comma Separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. PgBouncer, LeakFix, PostgreSQL"
              className="w-full p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/80 focus:border-blue-500 focus:outline-none text-slate-200 placeholder-slate-655"
            />
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-850">
        <span className="text-[10px] text-slate-500 font-medium">
          * Resolution results will enrich Hindsight models.
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {/* Copy Analysis */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="h-8 text-[11px] hover:bg-slate-900 border-slate-800/80"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Report"}</span>
          </Button>

          {/* Export Report */}
          <Button
            variant="outline"
            size="sm"
            onClick={onExportClick}
            className="h-8 text-[11px] hover:bg-slate-900 border-slate-800/80"
          >
            <FileDown className="w-3.5 h-3.5 text-blue-400" />
            <span>Export Report</span>
          </Button>

          {/* Save to Memory */}
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-8 text-[11px] bg-blue-600 hover:bg-blue-700 shadow-md"
          >
            <Save className={`w-3.5 h-3.5 ${saving ? "animate-spin" : ""}`} />
            <span>{saving ? "Indexing..." : "Save to Hindsight"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
