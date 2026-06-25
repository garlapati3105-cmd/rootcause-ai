import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface StatusIndicatorProps {
  status?: "success" | "warning" | "critical" | "info" | "neutral";
  size?: "sm" | "md" | "lg";
  className?: string;
  glow?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status = "success",
  size = "md",
  className,
  glow = true,
}) => {
  const sizeStyles = {
    sm: "w-1.5 h-1.5",
    md: "w-2.5 h-2.5",
    lg: "w-4 h-4",
  };

  const statusColors = {
    success: "bg-green-500 text-green-500",
    warning: "bg-amber-500 text-amber-500",
    critical: "bg-red-500 text-red-500",
    info: "bg-cyan-500 text-cyan-500",
    neutral: "bg-slate-500 text-slate-500",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-block rounded-full flex-shrink-0",
          statusColors[status],
          sizeStyles[size],
          glow && "animate-status-glow",
          className
        )
      )}
    />
  );
};
