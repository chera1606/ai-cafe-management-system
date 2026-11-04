"use client";

import type React from "react";
import { useState } from "react";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  periods?: string[];
  activePeriod?: string;
  onPeriodChange?: (period: string) => void;
  action?: React.ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  periods = ["Hourly", "Daily", "Weekly"],
  activePeriod = "Daily",
  onPeriodChange,
  action,
  isLoading = false,
  isEmpty = false,
  emptyMessage = "No chart metrics available for this period.",
  children,
}: ChartCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState(activePeriod);

  const handlePeriodClick = (p: string) => {
    setSelectedPeriod(p);
    if (onPeriodChange) onPeriodChange(p);
  };

  return (
    <div className="rounded-[14px] bg-surface border border-border p-5 sm:p-6 shadow-card transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold font-display text-foreground tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-foreground-muted mt-0.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {action}
          {periods.length > 0 && (
            <div className="flex items-center p-1 rounded-xl bg-surface-muted border border-border">
              {periods.map((p) => {
                const isActive = selectedPeriod === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePeriodClick(p)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? "bg-surface text-foreground shadow-2xs font-bold"
                        : "text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="w-full min-h-[220px] flex items-center justify-center">
        {isLoading ? (
          <div className="w-full h-64 rounded-xl bg-surface-muted/60 animate-pulse flex flex-col items-center justify-center gap-2">
            <span className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span className="text-xs text-foreground-muted">
              Loading chart metrics...
            </span>
          </div>
        ) : isEmpty ? (
          <div className="w-full h-64 flex flex-col items-center justify-center text-center p-6">
            <p className="text-xs font-medium text-foreground-muted">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <div className="w-full">{children}</div>
        )}
      </div>
    </div>
  );
}
