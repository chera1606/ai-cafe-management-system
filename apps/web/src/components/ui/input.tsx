"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      id,
      className = "",
      disabled,
      ...props
    },
    ref,
  ) => {
    const inputId = id || props.name || Math.random().toString(36).substring(7);

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-foreground tracking-wide"
          >
            {label}
            {props.required && <span className="text-accent ml-0.5">*</span>}
          </label>
        )}

        <div className="relative rounded-xl transition-all">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-foreground-muted">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={`w-full h-10 rounded-xl bg-surface border text-xs text-foreground placeholder:text-foreground-muted/60 transition-all duration-150 outline-none ${
              leftIcon ? "pl-9" : "pl-3.5"
            } ${rightIcon ? "pr-9" : "pr-3.5"} ${
              error
                ? "border-danger focus:border-danger focus:ring-2 focus:ring-danger-tint"
                : "border-border hover:border-foreground-muted/40 focus:border-primary focus:ring-2 focus:ring-primary-tint"
            } ${disabled ? "bg-surface-muted text-foreground-muted/60 cursor-not-allowed" : ""} ${className}`}
            {...props}
          />

          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground-muted">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-xs text-danger-text font-medium flex items-center gap-1 mt-1">
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-xs text-foreground-muted mt-1">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
