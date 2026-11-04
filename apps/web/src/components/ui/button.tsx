"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "amber"
    | "dark"
    | "danger"
    | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-bold tracking-tight rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1";

    const sizeStyles = {
      sm: "text-xs px-3 h-8 gap-1.5 rounded-lg font-semibold",
      md: "text-sm px-4 h-10 gap-2 rounded-xl font-bold",
      lg: "text-base px-6 h-12 gap-2.5 rounded-xl font-bold",
      icon: "h-10 w-10 p-2 rounded-xl aspect-square",
    };

    const variantStyles = {
      primary:
        "bg-primary-pressed hover:brightness-105 active:brightness-95 text-white shadow-xs border border-transparent",
      secondary:
        "bg-surface hover:bg-surface-muted text-foreground border border-border shadow-2xs",
      outline:
        "border border-border text-foreground hover:bg-surface-muted active:bg-surface-muted/80 bg-surface shadow-2xs",
      ghost:
        "text-foreground-muted hover:text-foreground hover:bg-surface-muted bg-transparent",
      amber:
        "bg-accent hover:opacity-90 text-white shadow-xs border border-transparent",
      dark: "bg-surface-muted hover:bg-surface text-foreground border border-border",
      danger:
        "bg-danger text-white hover:opacity-90 shadow-xs border border-transparent",
      destructive:
        "bg-danger text-white hover:opacity-90 shadow-xs border border-transparent",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span className="shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export interface LinkButtonProps {
  href: string;
  children: ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onClick?: () => void;
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  leftIcon,
  rightIcon,
  onClick,
}: LinkButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold tracking-tight rounded-xl transition-all duration-150 cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1";

  const sizeStyles = {
    sm: "text-xs px-3 h-8 gap-1.5 rounded-lg font-semibold",
    md: "text-sm px-4 h-10 gap-2 rounded-xl font-bold",
    lg: "text-base px-6 h-12 gap-2.5 rounded-xl font-bold",
    icon: "h-10 w-10 p-2 rounded-xl aspect-square",
  };

  const variantStyles = {
    primary:
      "bg-primary-pressed hover:brightness-105 active:brightness-95 text-white shadow-xs border border-transparent",
    secondary:
      "bg-surface hover:bg-surface-muted text-foreground border border-border shadow-2xs",
    outline:
      "border border-border text-foreground hover:bg-surface-muted active:bg-surface-muted/80 bg-surface shadow-2xs",
    ghost:
      "text-foreground-muted hover:text-foreground hover:bg-surface-muted bg-transparent",
    amber:
      "bg-accent hover:opacity-90 text-white shadow-xs border border-transparent",
    dark: "bg-surface-muted hover:bg-surface text-foreground border border-border",
    danger:
      "bg-danger text-white hover:opacity-90 shadow-xs border border-transparent",
    destructive:
      "bg-danger text-white hover:opacity-90 shadow-xs border border-transparent",
  };

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </Link>
  );
}
