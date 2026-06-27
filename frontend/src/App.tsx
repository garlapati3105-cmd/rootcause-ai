import React, { useState } from "react";
import { ThemeProvider } from "./providers/ThemeProvider";
import { ToastProvider } from "./components/ui/Toast";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { Dashboard } from "./pages/Dashboard";
import { AnalyzeIncident } from "./pages/AnalyzeIncident";
import { History } from "./pages/History";
import { Memory } from "./pages/Memory";
import { RuntimeAnalytics } from "./pages/RuntimeAnalytics";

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
        return <AnalyzeIncident />;
      case "/history":
        return <History />;
      case "/memory":
        return <Memory />;
      case "/runtime":
        return <RuntimeAnalytics />;
      case "/settings":
        return (
          <div className="glass p-8 rounded-2xl border border-slate-800/85 text-center max-w-xl mx-auto my-12 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center mx-auto text-cyan-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-100">Settings &amp; Configurations</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Configure LLM API keys (Groq, Hindsight), webhook endpoints, database alerts, and team access rules.
                API keys are currently managed via the <code className="text-cyan-400 bg-slate-900 px-1 py-0.5 rounded text-[10px]">backend/.env</code> file.
              </p>
            </div>
            <button
              onClick={() => setActivePath("/")}
              className="text-xs font-semibold text-slate-300 border border-slate-800 px-4 py-2 rounded-lg hover:bg-slate-900 transition-colors"
            >
              Back to Dashboard
            </button>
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
