"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface ThemeToggleProps {
  showMenu?: boolean;
  className?: string;
}

export function ThemeToggle({
  showMenu = false,
  className = "",
}: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const switchThemeWithTransition = (newTheme: string) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.add("theme-transitioning");
      setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 250);
    }
    setTheme(newTheme);
  };

  const toggleTheme = () => {
    const isDark = resolvedTheme === "dark";
    switchThemeWithTransition(isDark ? "light" : "dark");
  };

  if (!mounted) {
    return (
      <div
        className={`w-9 h-9 rounded-xl border border-border bg-surface flex items-center justify-center text-foreground-muted opacity-60 ${className}`}
        aria-hidden="true"
      >
        <span className="w-4 h-4 rounded-full bg-surface-muted" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  if (showMenu) {
    return (
      <div
        className={`flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-border ${className}`}
      >
        <button
          type="button"
          onClick={() => switchThemeWithTransition("light")}
          title="Light theme"
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
            theme === "light"
              ? "bg-surface text-primary shadow-xs"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => switchThemeWithTransition("dark")}
          title="Dark theme"
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
            theme === "dark"
              ? "bg-surface text-primary shadow-xs"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </button>
        <button
          type="button"
          onClick={() => switchThemeWithTransition("system")}
          title="System preference"
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
            theme === "system"
              ? "bg-surface text-primary shadow-xs"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Auto</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`relative p-2 w-9 h-9 rounded-xl border border-border bg-surface text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer overflow-hidden flex items-center justify-center ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {/* Sun Icon */}
        <Sun
          className={`w-4 h-4 text-amber-500 absolute transition-all duration-300 transform ${
            isDark
              ? "opacity-0 rotate-90 scale-50"
              : "opacity-100 rotate-0 scale-100"
          }`}
        />
        {/* Moon Icon */}
        <Moon
          className={`w-4 h-4 text-emerald-400 absolute transition-all duration-300 transform ${
            isDark
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 -rotate-90 scale-50"
          }`}
        />
      </div>
    </button>
  );
}
