import React from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface SkeletonProps {
  className?: string;
  variant?: "text" | "rect" | "circle";
  height?: string | number;
  width?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = "rect",
  height,
  width,
}) => {
  const baseClasses = "bg-slate-800 relative overflow-hidden rounded-md";
  
  const variantClasses = {
    text: "h-3 w-3/4 rounded",
    rect: "w-full h-full",
    circle: "rounded-full",
  };

  const style: React.CSSProperties = {
    height: height !== undefined ? height : undefined,
    width: width !== undefined ? width : undefined,
  };

  return (
    <div
      className={twMerge(clsx(baseClasses, variantClasses[variant], className))}
      style={style}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/30 to-transparent"
        animate={{
          x: ["-100%", "100%"],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: "easeInOut",
        }}
      />
    </div>
  );
};
