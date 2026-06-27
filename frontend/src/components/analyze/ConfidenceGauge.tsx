import React from "react";
import { motion } from "framer-motion";

interface ConfidenceGaugeProps {
  percentage: number;
}

export const ConfidenceGauge: React.FC<ConfidenceGaugeProps> = ({ percentage }) => {
  const radius = 38;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center space-y-2 select-none">
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* SVG Circle Gauge */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background Track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-slate-900 fill-none"
            strokeWidth={strokeWidth}
          />
          {/* Active Progress */}
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-blue-500 fill-none"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-lg font-bold text-slate-100 font-mono tracking-tighter"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            {percentage}%
          </motion.span>
          <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">
            Confidence
          </span>
        </div>
      </div>
    </div>
  );
};
