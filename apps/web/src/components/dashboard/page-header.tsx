"use client";

import type React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  action,
  children,
}: PageHeaderProps) {
  return (
    <div className="space-y-4 pb-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-[28px] font-semibold font-display text-foreground tracking-tight leading-snug">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="text-xs sm:text-sm text-foreground-muted mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {action}
          </div>
        )}
      </div>

      {children && <div className="pt-1">{children}</div>}
    </div>
  );
}
