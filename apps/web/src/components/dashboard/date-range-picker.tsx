"use client";

import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { useState } from "react";

export type DateRangePreset =
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "this_month"
  | "custom";

interface DateRangePickerProps {
  currentPreset?: DateRangePreset;
  onPresetChange?: (preset: DateRangePreset) => void;
}

export function DateRangePicker({
  currentPreset = "today",
  onPresetChange,
}: DateRangePickerProps) {
  const [selected, setSelected] = useState<DateRangePreset>(currentPreset);
  const [isOpen, setIsOpen] = useState(false);

  const presets: { id: DateRangePreset; label: string }[] = [
    { id: "today", label: "Today" },
    { id: "yesterday", label: "Yesterday" },
    { id: "7d", label: "Last 7 Days" },
    { id: "30d", label: "Last 30 Days" },
    { id: "this_month", label: "This Month" },
    { id: "custom", label: "Custom Range..." },
  ];

  const handleSelect = (preset: DateRangePreset) => {
    setSelected(preset);
    setIsOpen(false);
    if (onPresetChange) onPresetChange(preset);
  };

  const activeLabel = presets.find((p) => p.id === selected)?.label || "Today";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
      >
        <CalendarIcon className="w-3.5 h-3.5 text-primary" />
        <span>{activeLabel}</span>
        <ChevronDown className="w-3 h-3 text-foreground-muted" />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close date range menu"
            className="fixed inset-0 z-40 bg-transparent cursor-default border-0 outline-none w-full h-full"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 rounded-xl bg-surface border border-border shadow-xl z-50 p-1 divide-y divide-border/60">
            <div className="py-1">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelect(preset.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                    selected === preset.id
                      ? "bg-primary-tint text-primary-text font-bold"
                      : "text-foreground hover:bg-surface-muted"
                  }`}
                >
                  <span>{preset.label}</span>
                  {selected === preset.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
