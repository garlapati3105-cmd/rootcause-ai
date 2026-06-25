import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertTriangle, AlertOctagon, Info, X } from "lucide-react";

export type ToastType = "success" | "warning" | "error" | "info";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  toast: (title: string, description?: string, type?: ToastType, duration?: number) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, description?: string, type: ToastType = "info", duration = 4000) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastMessage = { id, title, description, type, duration };
      
      setToasts((prev) => [...prev, newToast]);
      
      if (duration > 0) {
        setTimeout(() => {
          dismiss(id);
        }, duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

// Internal Container & Toast Item components
const ToastContainer: React.FC<{ toasts: ToastMessage[]; dismiss: (id: string) => void }> = ({
  toasts,
  dismiss,
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="pointer-events-auto w-full glass border border-slate-700/60 rounded-xl shadow-2xl p-4 flex gap-3 items-start overflow-hidden"
          >
            {/* Status Icon */}
            <div className="flex-shrink-0 mt-0.5">
              {t.type === "success" && <CheckCircle className="w-5 h-5 text-green-500" />}
              {t.type === "warning" && <AlertTriangle className="w-5 h-5 text-amber-500" />}
              {t.type === "error" && <AlertOctagon className="w-5 h-5 text-red-500" />}
              {t.type === "info" && <Info className="w-5 h-5 text-cyan-500" />}
            </div>

            {/* Content */}
            <div className="flex-grow min-w-0">
              <h4 className="text-xs font-semibold text-slate-100 truncate">{t.title}</h4>
              {t.description && (
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>

            {/* Dismiss Button */}
            <button
              onClick={() => dismiss(t.id)}
              className="flex-shrink-0 text-slate-500 hover:text-slate-300 p-0.5 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
