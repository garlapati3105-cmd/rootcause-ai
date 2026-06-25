import React from "react";
import { Skeleton } from "../ui/Skeleton";

export const StatsGridSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="glass p-5 rounded-xl border border-slate-800/80 space-y-3">
          <div className="flex justify-between items-center">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="circle" width={24} height={24} />
          </div>
          <Skeleton variant="rect" width="40%" height={28} className="mt-1" />
          <div className="flex gap-2 items-center pt-1">
            <Skeleton variant="rect" width={32} height={14} />
            <Skeleton variant="text" width="45%" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const AIInsightsSkeleton: React.FC = () => {
  return (
    <div className="glass p-6 rounded-2xl border border-slate-800/80 space-y-6">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" width={40} height={40} />
          <div className="space-y-2 w-48">
            <Skeleton variant="text" width="35%" />
            <Skeleton variant="text" width="80%" />
          </div>
        </div>
        <div className="flex gap-3">
          <Skeleton variant="rect" width={80} height={32} />
          <Skeleton variant="rect" width={80} height={32} />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="space-y-2">
            <Skeleton variant="text" width="30%" />
            <div className="flex gap-2">
              <Skeleton variant="circle" width={16} height={16} className="mt-0.5" />
              <div className="space-y-1.5 w-full">
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" />
              </div>
            </div>
          </div>
          <div className="h-[1px] bg-slate-800" />
          <div className="space-y-2">
            <Skeleton variant="text" width="20%" />
            <Skeleton variant="rect" width="100%" height={56} />
          </div>
        </div>

        <div className="glass p-5 rounded-xl border border-slate-850 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="90%" />
          </div>
          <Skeleton variant="rect" width="100%" height={36} />
        </div>
      </div>
    </div>
  );
};

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Trend line chart card */}
      <div className="lg:col-span-2 glass p-5 rounded-xl border border-slate-800/80 space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton variant="text" width="30%" />
          <Skeleton variant="text" width="15%" />
        </div>
        <Skeleton variant="rect" width="100%" height={240} />
      </div>

      {/* Distribution pie chart card */}
      <div className="glass p-5 rounded-xl border border-slate-800/80 space-y-4">
        <Skeleton variant="text" width="40%" />
        <div className="flex justify-center py-6">
          <Skeleton variant="circle" width={160} height={160} />
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC = () => {
  return (
    <div className="glass p-5 rounded-xl border border-slate-800/80 space-y-4">
      {/* Header controls skeleton */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 items-center pb-2">
        <Skeleton variant="rect" width={220} height={32} />
        <div className="flex gap-2 w-full sm:w-auto">
          <Skeleton variant="rect" width={120} height={32} />
          <Skeleton variant="rect" width={120} height={32} />
        </div>
      </div>

      {/* Rows skeleton */}
      <div className="space-y-2 border border-slate-800 rounded-lg overflow-hidden">
        <div className="bg-slate-900/50 p-4 border-b border-slate-850 flex justify-between">
          <Skeleton variant="text" width="15%" />
          <Skeleton variant="text" width="10%" />
          <Skeleton variant="text" width="10%" />
          <Skeleton variant="text" width="15%" />
          <Skeleton variant="text" width="15%" />
          <Skeleton variant="text" width="8%" />
        </div>
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="p-4 flex justify-between items-center border-b border-slate-800/50">
            <div className="space-y-1 w-1/4">
              <Skeleton variant="text" width="30%" />
              <Skeleton variant="text" width="90%" />
            </div>
            <Skeleton variant="rect" width={60} height={20} className="rounded-full" />
            <Skeleton variant="rect" width={60} height={20} className="rounded-full" />
            <Skeleton variant="rect" width={80} height={20} />
            <div className="space-y-1 w-1/6">
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="40%" />
            </div>
            <Skeleton variant="rect" width={32} height={28} className="rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const RuntimeSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="glass p-5 rounded-xl border border-slate-800/80 space-y-2">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="rect" width="55%" height={24} />
          <Skeleton variant="text" width="80%" />
        </div>
      ))}
    </div>
  );
};
