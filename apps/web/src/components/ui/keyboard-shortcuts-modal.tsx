"use client";

import { Command, X } from "lucide-react";
import React from "react";

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  const shortcutGroups = [
    {
      group: "Navigation",
      shortcuts: [
        { key: "g d", desc: "Go to Overview Dashboard" },
        { key: "g o", desc: "Go to Orders list" },
        { key: "g k", desc: "Go to Kitchen Display (KDS)" },
        { key: "g p", desc: "Go to POS Terminal" },
        { key: "g i", desc: "Go to Inventory" },
      ],
    },
    {
      group: "Actions & Search",
      shortcuts: [
        { key: "⌘ K / Ctrl+K", desc: "Open Command Palette & Global Search" },
        { key: "/", desc: "Focus primary search input" },
        { key: "n", desc: "Create new order shortcut" },
        { key: "?", desc: "Open this keyboard shortcuts help" },
        { key: "Esc", desc: "Close drawer, dialog, or modal" },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-surface border border-border rounded-2xl shadow-2xl p-6 overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary-text flex items-center justify-center border border-primary/20">
              <Command className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold font-display text-foreground">
              Keyboard Shortcuts
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-6">
          {shortcutGroups.map((g) => (
            <div key={g.group} className="space-y-2.5">
              <h4 className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">
                {g.group}
              </h4>
              <div className="divide-y divide-border">
                {g.shortcuts.map((s) => (
                  <div
                    key={s.key}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="text-foreground">{s.desc}</span>
                    <kbd className="px-2 py-1 rounded-md bg-surface-muted border border-border text-foreground font-mono text-[11px] font-semibold">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-border text-center text-[11px] text-foreground-muted">
          Press{" "}
          <kbd className="px-1.5 py-0.5 rounded bg-surface-muted border border-border font-mono font-semibold">
            ?
          </kbd>{" "}
          anywhere to toggle this cheat-sheet.
        </div>
      </div>
    </div>
  );
}
