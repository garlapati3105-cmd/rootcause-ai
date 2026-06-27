import React, { useState } from "react";
import * as Icons from "lucide-react";
import { useToast } from "../components/ui/Toast";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { Modal } from "../components/ui/Modal";
import { IncidentForm } from "../components/analyze/IncidentForm";
import { LogUploader } from "../components/analyze/LogUploader";
import { SampleTemplates } from "../components/analyze/SampleTemplates";
import { ProcessingTimeline } from "../components/analyze/ProcessingTimeline";
import { AnalysisResults } from "../components/analyze/AnalysisResults";
import { EmptyState } from "../components/ui/EmptyState";
import {
  INCIDENT_TEMPLATES,
} from "../constants/incidentTemplates";
import type { IncidentTemplate } from "../constants/incidentTemplates";
import type { FrontendAnalysisResult as AnalysisResult } from "../services/api";
import { useAnalysis } from "../hooks/useApi";
import { motion, AnimatePresence } from "framer-motion";

export const AnalyzeIncident: React.FC = () => {
  const { toast } = useToast();
  const { submitAnalysis } = useAnalysis();

  // Form states
  const [title, setTitle] = useState("");
  const [service, setService] = useState("");
  const [environment, setEnvironment] = useState<"Production" | "Staging" | "Development">("Production");
  const [severity, setSeverity] = useState<"critical" | "high" | "medium" | "low">("critical");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [logs, setLogs] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);

  // App lifecycle state: "input" | "processing" | "loading_results" | "results" | "error"
  const [appState, setAppState] = useState<"input" | "processing" | "loading_results" | "results" | "error">("input");

  // Results details
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Simulation error toggle
  const [simulateError, setSimulateError] = useState(false);

  // Last submitted form state (captured when handleAnalyze is called)
  const [submittedForm, setSubmittedForm] = useState<{
    title: string; service: string; environment: string;
    severity: string; selectedTags: string[]; logs: string;
  } | null>(null);

  // Previous analysis storage
  const [previousAnalysis, setPreviousAnalysis] = useState({
    id: "INC-3942",
    title: "Database Connection Pool Exhaustion (PostgreSQL)",
    service: "db-service",
    severity: "critical",
    status: "Resolved",
    time: "24h ago"
  });

  // Export modal state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"md" | "pdf" | "json" | "txt">("md");

  // Selection handler for templates
  const handleSelectTemplate = (tmpl: IncidentTemplate) => {
    setSelectedTemplateId(tmpl.id);
    setTitle(tmpl.title);
    setService(tmpl.service);
    setEnvironment(tmpl.environment);
    setSeverity(tmpl.severity);
    setSelectedTags(tmpl.tags);
    setLogs(tmpl.logs);
    toast("Template Loaded", `Injected preset logs for '${tmpl.name}'`, "success", 2000);
  };

  // Triggers the AI processing sequence
  const handleAnalyze = () => {
    if (!logs.trim()) {
      toast("Input Log Required", "Please paste or upload an incident log to initiate analysis.", "warning");
      return;
    }

    // Capture form values for use in handleProcessingComplete
    setSubmittedForm({ title, service, environment, severity, selectedTags, logs });
    setAppState("processing");
    toast("Diagnostics Initiated", "Deploying AI telemetry stream agents...", "info", 1500);
  };

  // Callback when processing animation completes — calls real backend
  const handleProcessingComplete = async () => {
    if (simulateError) {
      setAppState("error");
      toast("Analysis Failed", "cascadeflow encountered host buffer allocation boundaries.", "error");
      return;
    }

    setAppState("loading_results");

    const form = submittedForm ?? { title, service, environment, severity, selectedTags, logs };

    const liveResult = await submitAnalysis({
      title: form.title,
      service_name: form.service || "unknown-service",
      environment: form.environment,
      severity: form.severity,
      selected_tags: form.selectedTags,
      logs: form.logs,
    });

    if (liveResult) {
      // The backend returns camelCase matching the mock AnalysisResult shape
      setAnalysisResult(liveResult as unknown as AnalysisResult);
      setAppState("results");
      toast("Diagnosis Completed", "Generated root cause insights and resolution steps.", "success");
    } else {
      setAppState("error");
      toast("Analysis Failed", "Backend returned an error. Check server logs.", "error");
    }
  };

  // Clear form fields
  const handleResetForm = () => {
    setTitle("");
    setService("");
    setEnvironment("Production");
    setSeverity("critical");
    setSelectedTags([]);
    setLogs("");
    setSelectedTemplateId(undefined);
    toast("Form Reset", "Cleared input fields and logs", "info", 1500);
  };

  // Save completion callback
  const handleSaveComplete = () => {
    // Update previous analysis card to reflect the current incident details
    setPreviousAnalysis({
      id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title || "Unclassified Incident Logs Run",
      service: service || "unknown-api",
      severity: severity,
      status: "Resolved",
      time: "Just now"
    });
  };

  return (
    <div className="space-y-6 md:space-y-8 select-none">
      {/* Simulation Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Icons.SlidersHorizontal className="w-4 h-4 text-blue-500" />
            Analyze Incident Prototype Simulation Controls
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">
            Toggle configurations to simulate successful diagnoses or system processing failures.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSimulateError((prev) => {
                const next = !prev;
                toast(
                  next ? "Error Simulation Enabled" : "Error Simulation Disabled",
                  next ? "Next analysis run will trigger failure state." : "Next analysis run will resolve normally.",
                  next ? "warning" : "info"
                );
                return next;
              });
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
              simulateError
                ? "bg-red-500/20 border-red-500 text-red-300"
                : "border-slate-850 bg-slate-950/40 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Icons.AlertTriangle className="w-3.5 h-3.5" />
            <span>Simulate Error State: {simulateError ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Main Page Layout Switcher */}
      <AnimatePresence mode="wait">
        {/* 1. INPUT FORM STATE */}
        {appState === "input" && (
          <motion.div
            key="input-state"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-start"
          >
            {/* Left Column (Inputs) */}
            <div className="lg:col-span-2 glass p-5 md:p-6 rounded-2xl border border-slate-800/85 space-y-6 shadow-xl">
              <div className="border-b border-slate-850 pb-4">
                <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2 uppercase tracking-wider">
                  <Icons.ShieldAlert className="w-4 h-4 text-blue-500" />
                  Incident Ingestion Console
                </h2>
                <p className="text-[10px] text-slate-500 mt-1">
                  Specify details and feed logs into the AI engine to isolate error patterns.
                </p>
              </div>

              {/* Sample Templates selector */}
              <SampleTemplates onSelect={handleSelectTemplate} selectedId={selectedTemplateId} />

              {/* Form Inputs */}
              <IncidentForm
                title={title}
                setTitle={setTitle}
                service={service}
                setService={setService}
                environment={environment}
                setEnvironment={setEnvironment}
                severity={severity}
                setSeverity={setSeverity}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
              />

              {/* Log text uploader */}
              <LogUploader value={logs} onChange={setLogs} />

              {/* CTA Buttons */}
              <div className="flex gap-3 justify-end pt-2 border-t border-slate-850">
                <Button
                  variant="ghost"
                  onClick={handleResetForm}
                  className="h-9 px-4 text-xs text-slate-400 hover:text-slate-200"
                >
                  Clear Form
                </Button>
                
                <Button
                  variant="primary"
                  onClick={handleAnalyze}
                  className="h-9 px-6 text-xs bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/10"
                >
                  <Icons.Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze Incident</span>
                </Button>
              </div>
            </div>

            {/* Right Column (Instructions & Tips) */}
            <div className="space-y-6">
              {logs.trim() === "" ? (
                <EmptyState
                  title="Ingestion Engine Idle"
                  description="Paste or upload an incident log to begin AI analysis."
                  ctaText="Load Sample Template"
                  onCtaClick={() => handleSelectTemplate(INCIDENT_TEMPLATES[0])}
                  icon={<Icons.Terminal className="w-8 h-8 text-blue-500" />}
                />
              ) : (
                <>
                  {/* Card 1: Supported Formats */}
                  <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-3">
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 select-none">
                      <Icons.Terminal className="w-4 h-4 text-blue-500" />
                      Supported Log Formats
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-relaxed select-none">
                      RootCause parsers isolate telemetry lines and stack frames from standard formats:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-350 select-none">
                      <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <span>Syslog Output</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                        <span>JSON Logs</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Stack Traces</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                        <span>Plain Text</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: AI Analysis Tips */}
                  <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-3 select-none">
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Icons.HelpCircle className="w-4 h-4 text-indigo-500" />
                      AI Diagnostics Tips
                    </h3>
                    <ul className="space-y-2 text-[11px] text-slate-400">
                      <li className="flex items-start gap-2.5">
                        <Icons.Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>Provide complete stack traces with line numbers.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Icons.Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>Ensure logs capture timestamps and process logs leading to exits.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Icons.Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>State full service labels and environment variables if possible.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Icons.Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>Filter out repetitive debug statements before pasting.</span>
                      </li>
                    </ul>
                  </div>
                </>
              )}

              {/* Card 3: Previous Analysis summary */}
              <div className="glass p-5 rounded-xl border border-slate-800/80 shadow-md space-y-3 select-none">
                <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Icons.History className="w-4 h-4 text-purple-500" />
                    Last Analyzed Incident
                  </h3>
                  <span className="text-[9px] font-semibold text-emerald-400 px-1.5 py-0.2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                    {previousAnalysis.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <strong className="text-slate-300 font-bold block max-w-[160px] truncate">
                      {previousAnalysis.title}
                    </strong>
                    <span className="text-[10px] text-slate-500 font-mono">{previousAnalysis.time}</span>
                  </div>
                  <div className="flex gap-2.5 text-[10px] font-mono text-slate-500 pt-1">
                    <div>
                      <span>ID:</span> <span className="text-slate-350">{previousAnalysis.id}</span>
                    </div>
                    <div>
                      <span>Service:</span> <span className="text-slate-350">{previousAnalysis.service}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* 2. PROCESSING TIMELINE STATE */}
        {appState === "processing" && (
          <motion.div
            key="processing-state"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="py-12"
          >
            <ProcessingTimeline
              templateId={selectedTemplateId || "generic"}
              onComplete={handleProcessingComplete}
            />
          </motion.div>
        )}

        {/* 3. PREMIUM SKELETON LOADER STATE */}
        {appState === "loading_results" && (
          <motion.div
            key="loading-results-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 md:space-y-8 max-w-4xl mx-auto py-4 animate-pulse"
          >
            <div className="flex justify-between items-center">
              <Skeleton variant="text" width={220} height={16} />
              <Skeleton variant="rect" width={100} height={32} className="rounded-lg" />
            </div>
            
            {/* Mocking results card shapes */}
            <Skeleton variant="rect" width="100%" height={160} className="rounded-xl" />
            <Skeleton variant="rect" width="100%" height={220} className="rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton variant="rect" width="100%" height={140} className="rounded-xl" />
              <Skeleton variant="rect" width="100%" height={140} className="rounded-xl" />
            </div>
            <Skeleton variant="rect" width="100%" height={180} className="rounded-xl" />
          </motion.div>
        )}

        {/* 4. SUCCESS RESULTS STATE */}
        {appState === "results" && analysisResult && (
          <motion.div
            key="results-state"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Header / Navigation Controls */}
            <div className="flex justify-between items-center bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    Diagnostic Outcome
                  </span>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded-full border border-emerald-500/20 font-bold font-mono">
                    SUCCESS
                  </span>
                </div>
                <h2 className="text-xs font-bold text-slate-200">
                  {title || "Unclassified Incident Logs"}
                </h2>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setAppState("input")}
                className="h-8 text-[11px] border-slate-800 hover:bg-slate-900 hover:text-white transition-colors"
              >
                <Icons.Edit3 className="w-3.5 h-3.5 text-blue-500" />
                <span>Modify Ingestion Logs</span>
              </Button>
            </div>

            {/* Results Cards Stack */}
            <AnalysisResults
              result={analysisResult}
              onExportClick={() => setIsExportOpen(true)}
              onSaveComplete={handleSaveComplete}
            />
          </motion.div>
        )}

        {/* 5. ERROR STATE */}
        {appState === "error" && (
          <motion.div
            key="error-state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="max-w-xl mx-auto my-12"
          >
            <div className="glass p-6 md:p-8 rounded-2xl border border-red-500/20 shadow-xl shadow-red-500/5 text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />
              
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center mx-auto text-red-500">
                <Icons.AlertOctagon className="w-8 h-8 animate-bounce" />
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-100">AI Diagnostic Loop Aborted</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  The diagnostics engine failed to route context models. cascadeflow runtime reported a stack depth error (Code: ERR_DEPTH_EXCEEDED).
                </p>
              </div>

              <div className="flex gap-3 justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={() => setAppState("input")}
                  className="h-9 px-5 text-xs text-slate-300 border-slate-800 hover:bg-slate-900"
                >
                  <Icons.Edit3 className="w-3.5 h-3.5 text-blue-500" />
                  <span>Edit Logs</span>
                </Button>
                
                <Button
                  variant="primary"
                  onClick={handleAnalyze}
                  className="h-9 px-5 text-xs bg-blue-600 hover:bg-blue-700 shadow-md"
                >
                  <Icons.RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Analysis</span>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. EXPORT PREVIEW MODAL */}
      <Modal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        title="Export Incident Report Preview"
        size="lg"
        footer={
          <div className="flex items-center gap-3 select-none">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExportOpen(false)}
              className="text-xs border-slate-800 hover:bg-slate-900"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setIsExportOpen(false);
                toast(
                  "Export Succeeded",
                  `Incident report compiled successfully in .${exportFormat} format.`,
                  "success"
                );
              }}
              className="text-xs bg-blue-600 hover:bg-blue-700"
            >
              Confirm Download
            </Button>
          </div>
        }
      >
        <div className="space-y-4 select-none">
          {/* Format Tabs */}
          <div className="flex border-b border-slate-800/80 pb-0.5">
            {(["md", "pdf", "json", "txt"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setExportFormat(fmt)}
                className={`px-4 py-2 border-b-2 text-xs font-semibold uppercase transition-colors cursor-pointer ${
                  exportFormat === fmt
                    ? "border-blue-500 text-blue-400 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-350"
                }`}
              >
                {fmt === "md" ? "Markdown" : fmt === "pdf" ? "PDF Report" : fmt === "json" ? "JSON Format" : "Raw Text"}
              </button>
            ))}
          </div>

          {/* Export Code Box */}
          <div className="bg-slate-950/80 border border-slate-900 p-4 rounded-xl font-mono text-[11px] leading-relaxed max-h-[300px] overflow-y-auto text-slate-400 select-text scrollbar-thin">
            {exportFormat === "md" && (
              <pre className="whitespace-pre-wrap">
{`# RootCause AI Incident Diagnosis Report
**Incident Title:** ${title || "Postgres Pool Exhaustion"}
**Assigned Model:** ${analysisResult?.runtime.selectedModel || "Gemini 1.5 Pro"}
**Confidence:** ${analysisResult?.rootCause.confidence || 94}%

## Root Cause Summary
${analysisResult?.rootCause.primaryCause}

## Suggested Resolutions
${analysisResult?.suggestedResolution.steps.map((st, i) => `${i + 1}. ${st}`).join("\n")}`}
              </pre>
            )}
            {exportFormat === "pdf" && (
              <div className="space-y-4 font-sans select-none text-slate-300 p-2">
                <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                  <span className="font-bold text-xs uppercase tracking-wide">RootCause AI System Diagnostics</span>
                  <span className="text-[10px] text-slate-500 font-mono">Date: 2026-06-26</span>
                </div>
                <div className="space-y-1">
                  <h1 className="text-sm font-bold text-slate-100 leading-tight">{title || "Postgres Pool Exhaustion"}</h1>
                  <p className="text-[10px] text-slate-500">Service: {service || "billing-service"} | Environment: {environment}</p>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-850">
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Executive Summary</span>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-1">{analysisResult?.rootCause.explanation}</p>
                </div>
              </div>
            )}
            {exportFormat === "json" && (
              <pre className="whitespace-pre">
{JSON.stringify({
  incident: {
    title: title || "Postgres Pool Exhaustion",
    service: service || "billing-service",
    environment,
    severity,
    tags: selectedTags
  },
  diagnosis: {
    primaryCause: analysisResult?.rootCause.primaryCause,
    confidence: analysisResult?.rootCause.confidence,
    steps: analysisResult?.suggestedResolution.steps
  }
}, null, 2)}
              </pre>
            )}
            {exportFormat === "txt" && (
              <pre className="whitespace-pre-wrap">
{`INCIDENT DIAGNOSTICS DUMP
=========================
Title: ${title}
Service: ${service}
Severity: ${severity}
Tags: ${selectedTags.join(", ")}

DIAGNOSIS EXPLANATION:
${analysisResult?.rootCause.explanation}

SUGGESTED RESOLUTION STEPS:
${analysisResult?.suggestedResolution.steps.map((s, i) => `[${i + 1}] ${s}`).join("\n")}`}
              </pre>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
