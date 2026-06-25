import React from "react";
import { CheckCircle2, Terminal } from "lucide-react";
import { Button } from "./Button";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  ctaText?: string;
  onCtaClick?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "Your infrastructure is healthy.",
  description = "No active production incidents detected. Everything is operating normally.",
  ctaText = "Analyze Logs Manually",
  onCtaClick,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center glass rounded-2xl border border-slate-800/80 shadow-lg max-w-lg mx-auto my-6 select-none">
      {/* Icon Illustration */}
      <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/25 flex items-center justify-center mb-5 text-green-500 shadow-md shadow-green-500/5 animate-pulse">
        {icon || <CheckCircle2 className="w-8 h-8" />}
      </div>

      {/* Message */}
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
        {description}
      </p>

      {/* Call to action */}
      {onCtaClick && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onCtaClick}
          className="mt-6 border border-slate-700/60 hover:bg-slate-800 hover:text-white"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{ctaText}</span>
        </Button>
      )}
    </div>
  );
};
