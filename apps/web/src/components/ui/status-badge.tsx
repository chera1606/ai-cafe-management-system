"use client";

import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Truck,
} from "lucide-react";

export type StatusVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

interface StatusBadgeProps {
  status: string;
  variant?: StatusVariant;
  size?: "sm" | "md";
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  variant,
  size = "md",
  showIcon = true,
  className = "",
}: StatusBadgeProps) {
  const norm = status.toUpperCase().replace(/\s+/g, "_");

  // Auto-detect variant and icon if not explicitly provided
  let determinedVariant: StatusVariant = variant || "neutral";
  let IconComponent = HelpCircle;

  switch (norm) {
    case "COMPLETED":
    case "PAID":
    case "READY":
    case "ACTIVE":
    case "RESOLVED":
    case "OK":
      determinedVariant = variant || "success";
      IconComponent = CheckCircle2;
      break;

    case "PREPARING":
    case "ACCEPTED":
    case "IN_PROGRESS":
      determinedVariant = variant || "warning";
      IconComponent = Flame;
      break;

    case "PENDING":
    case "NEW":
    case "UNPAID":
    case "OPEN":
    case "PARTIAL":
      determinedVariant = variant || "info";
      IconComponent = Clock;
      break;

    case "CANCELLED":
    case "REFUNDED":
    case "OUT":
    case "OVERDUE":
    case "SUSPENDED":
    case "URGENT":
    case "HIGH":
      determinedVariant = variant || "danger";
      IconComponent =
        norm === "CANCELLED" || norm === "REFUNDED" ? Ban : AlertCircle;
      break;

    case "LOW":
    case "EXPIRING":
    case "MEDIUM":
      determinedVariant = variant || "warning";
      IconComponent = AlertTriangle;
      break;

    case "DELIVERING":
      determinedVariant = variant || "info";
      IconComponent = Truck;
      break;

    default:
      determinedVariant = variant || "neutral";
      IconComponent = HelpCircle;
      break;
  }

  const variantStyles: Record<StatusVariant, string> = {
    success: "bg-primary-tint text-primary-text border-primary/25",
    warning: "bg-warning-tint text-warning-text border-warning/25",
    danger: "bg-danger-tint text-danger-text border-danger/25",
    info: "bg-info-tint text-info-text border-info/25",
    neutral: "bg-surface-muted text-foreground-muted border-border",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] gap-1 rounded-md",
    md: "px-2.5 py-1 text-xs gap-1.5 rounded-lg",
  };

  const formattedText = status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center font-medium border select-none ${variantStyles[determinedVariant]} ${sizeStyles[size]} ${className}`}
    >
      {showIcon && (
        <IconComponent
          className={
            size === "sm" ? "w-3 h-3 shrink-0" : "w-3.5 h-3.5 shrink-0"
          }
          aria-hidden="true"
        />
      )}
      <span>{formattedText}</span>
    </span>
  );
}
