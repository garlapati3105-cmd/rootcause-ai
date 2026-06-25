import React from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "destructive";
  size?: "sm" | "md" | "lg";
  animate?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = "primary",
  size = "md",
  animate = true,
  type = "button",
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed select-none";
  
  const variantStyles = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-blue-500/20",
    secondary: "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-300 hover:text-slate-100",
    outline: "bg-transparent hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600",
    destructive: "bg-red-600 hover:bg-red-700 text-white shadow-sm border border-red-500/20",
  };

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2.5",
  };

  const mergedClasses = twMerge(clsx(baseStyle, variantStyles[variant], sizeStyles[size], className));

  if (!animate) {
    return (
      <button type={type} className={mergedClasses} {...props}>
        {children}
      </button>
    );
  }

  const MotionButton = motion.button as any;

  return (
    <MotionButton
      type={type}
      className={mergedClasses}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.1 }}
      {...props}
    >
      {children}
    </MotionButton>
  );
};
