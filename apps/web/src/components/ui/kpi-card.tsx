"use client";

import { ArrowDownRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";

interface KpiCardProps {
  title: string;
  value: number;
  formatAs?: "currency" | "number" | "raw";
  delta?: number;
  deltaLabel?: string;
  sparklineData?: number[];
  icon?: React.ReactNode;
  subtitle?: string;
  href?: string;
}

export function KpiCard({
  title,
  value,
  formatAs = "number",
  delta,
  deltaLabel = "vs yesterday",
  sparklineData,
  icon,
  subtitle,
  href,
}: KpiCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 600;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - 2 ** (-10 * progress);
      setDisplayValue(Math.round(eased * value));

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    requestAnimationFrame(step);
  }, [value]);

  const formattedNum = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(displayValue);

  // Compact representation for small viewports
  const compactNum =
    displayValue >= 1000000
      ? `${(displayValue / 1000000).toFixed(1)}M`
      : displayValue >= 10000
        ? `${(displayValue / 1000).toFixed(1)}K`
        : formattedNum;

  const isPositive = delta !== undefined && delta >= 0;

  // Mini sparkline SVG renderer with fixed height
  const renderSparkline = () => {
    if (!sparklineData || sparklineData.length < 2) return null;
    const min = Math.min(...sparklineData);
    const max = Math.max(...sparklineData);
    const range = max - min || 1;
    const width = 64;
    const height = 24;

    const points = sparklineData
      .map((val, idx) => {
        const x = (idx / (sparklineData.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    return (
      <svg
        width={width}
        height={height}
        className="overflow-visible shrink-0 text-primary opacity-80"
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  const content = (
    <div className="h-full flex flex-col justify-between p-5 rounded-[14px] bg-surface border border-border shadow-card hover:shadow-md hover:-translate-y-[1px] hover:border-primary/40 transition-all duration-200 group">
      {/* Top Row: Single-line label + small tinted icon chip */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted truncate">
          {title}
        </span>
        {icon && (
          <div className="w-7 h-7 rounded-lg bg-primary-tint text-primary flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      {/* Middle Row: Single-line value with 14px ETB prefix and 28px tabular-nums */}
      <div className="my-2.5 flex items-baseline gap-1.5 whitespace-nowrap overflow-hidden">
        {formatAs === "currency" && (
          <span className="text-sm font-semibold text-foreground-muted select-none">
            ETB
          </span>
        )}
        <span className="text-[28px] font-bold font-display text-foreground tracking-tight tabular-nums leading-none">
          <span className="hidden sm:inline">{formattedNum}</span>
          <span className="inline sm:hidden">{compactNum}</span>
        </span>
      </div>

      {/* Bottom Row: Delta pill + subtitle + fixed sparkline */}
      <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-border/40">
        <div className="flex items-center gap-1.5 min-w-0">
          {delta !== undefined ? (
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold tabular-nums ${
                isPositive
                  ? "bg-primary-tint text-primary-text"
                  : "bg-danger-tint text-danger-text"
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3 h-3 mr-0.5" />
              )}
              {Math.abs(delta)}%
            </span>
          ) : null}
          <span className="text-[11px] text-foreground-muted truncate">
            {subtitle || deltaLabel}
          </span>
        </div>

        <div className="shrink-0 flex items-center gap-1">
          {renderSparkline()}
          {href && (
            <ChevronRight className="w-3.5 h-3.5 text-foreground-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          )}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full cursor-pointer focus:outline-none"
      >
        {content}
      </Link>
    );
  }

  return content;
}
