import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "success" | "warning" | "critical" | "info" | "neutral";
  size?: "sm" | "md";
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = "neutral",
  size = "md",
}) => {
  const baseStyle = "inline-flex items-center font-semibold rounded-full border select-none";
  
  const variantStyles = {
    primary: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    secondary: "text-slate-300 bg-slate-800 border-slate-700",
    success: "text-green-400 bg-green-500/10 border-green-500/20",
    warning: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    critical: "text-red-400 bg-red-500/10 border-red-500/20",
    info: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    neutral: "text-slate-400 bg-slate-500/10 border-slate-500/20",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] gap-1",
    md: "px-2.5 py-0.5 text-xs gap-1.5",
  };

  return (
    <span className={twMerge(clsx(baseStyle, variantStyles[variant], sizeStyles[size], className))}>
      {children}
    </span>
  );
};
