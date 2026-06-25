import React, { useState } from "react";
import { ThemeProvider } from "./providers/ThemeProvider";
import { ToastProvider } from "./components/ui/Toast";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { Dashboard } from "./pages/Dashboard";
import { Info, Sparkles, Terminal, Activity, Brain } from "lucide-react";
import { Button } from "./components/ui/Button";

const AppContent: React.FC = () => {
  const [activePath, setActivePath] = useState("/");

  const handleNavigate = (path: string) => {
    setActivePath(path);
  };

  const renderContent = () => {
    switch (activePath) {
      case "/":
        return <Dashboard />;
      case "/analyze":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center mx-auto text-blue-500">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">AI Incident Analysis Engine</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Autonomous agent diagnostics stream will execute here in Sprint 2. Use Hindsight memory layers to locate configuration drift and deploy patch pull requests directly to the repository.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setActivePath("/")} size="sm">
              Back to Dashboard
            </Button>
          </div>
        );
      case "/history":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center mx-auto text-indigo-500">
              <Terminal className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">Incident Audit History</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Complete database logs, trace reports, and response action records. Explore previous diagnostic runs, resolution times, and team task reviews in Sprint 2.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setActivePath("/")} size="sm">
              Back to Dashboard
            </Button>
          </div>
        );
      case "/memory":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center mx-auto text-purple-500">
              <Brain className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">Hindsight Memory Timeline</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Persistent database representing past outages and operational context. RootCause AI consults this memory automatically during diagnostic trace runs to locate similar historical events.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setActivePath("/")} size="sm">
              Back to Dashboard
            </Button>
          </div>
        );
      case "/runtime":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-500">
              <Activity className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">Runtime Intelligence Dashboard</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Telemetry charts showing trace processing rates, error rate percentages, and resource utilization counters will be mapped here in Sprint 2.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setActivePath("/")} size="sm">
              Back to Dashboard
            </Button>
          </div>
        );
      case "/settings":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center mx-auto text-cyan-500">
              <Info className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">Settings & Configurations</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Configure LLM API keys, webhook endpoints, database alerts, Slack integrations, and team access rules. Available in Sprint 2.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setActivePath("/")} size="sm">
              Back to Dashboard
            </Button>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <DashboardLayout activePath={activePath} onNavigate={handleNavigate}>
      {renderContent()}
    </DashboardLayout>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
