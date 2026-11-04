"use client";

import {
  ChevronRight,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { realtimeBus } from "@/lib/realtime-bus";
import { ThemeToggle } from "../ui/theme-toggle";
import { DateRangePicker } from "./date-range-picker";
import { NotificationCenter } from "./notification-center";

interface TopbarProps {
  onOpenCommandPalette: () => void;
  onOpenShortcuts: () => void;
  onToggleMobileSidebar: () => void;
}

export function Topbar({
  onOpenCommandPalette,
  onOpenShortcuts,
  onToggleMobileSidebar,
}: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isConnected, setIsConnected] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const unsub = realtimeBus.onConnectionChange(setIsConnected);
    return unsub;
  }, []);

  // Generate clean breadcrumbs without duplicate "Dashboard > Dashboard"
  const pathSegments = pathname.split("/").filter(Boolean);
  const isOnlyDashboard =
    pathSegments.length === 1 && pathSegments[0] === "dashboard";

  return (
    <header className="sticky top-0 z-30 h-16 w-full border-b border-border bg-surface/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 transition-colors">
      {/* Left: Mobile trigger & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl border border-border bg-surface text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Dynamic Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="hidden sm:flex items-center gap-1.5 text-xs"
        >
          {isOnlyDashboard ? (
            <span className="font-semibold text-foreground">Dashboard</span>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="text-foreground-muted hover:text-foreground transition-colors font-medium"
              >
                Dashboard
              </Link>
              {pathSegments
                .filter((seg) => seg !== "dashboard")
                .map((segment, idx, arr) => {
                  const href =
                    "/" +
                    pathSegments
                      .slice(0, pathSegments.indexOf(segment) + 1)
                      .join("/");
                  const label = segment
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase());
                  const isLast = idx === arr.length - 1;

                  return (
                    <React.Fragment key={href}>
                      <ChevronRight className="w-3.5 h-3.5 text-foreground-muted/40 shrink-0" />
                      {isLast ? (
                        <span className="font-semibold text-foreground truncate max-w-[180px]">
                          {label}
                        </span>
                      ) : (
                        <Link
                          href={href}
                          className="text-foreground-muted hover:text-foreground transition-colors font-medium truncate max-w-[140px]"
                        >
                          {label}
                        </Link>
                      )}
                    </React.Fragment>
                  );
                })}
            </>
          )}
        </nav>
      </div>

      {/* Center: Search / Command Palette Trigger (max-w 520px per spec) */}
      <div className="flex-1 max-w-[520px] hidden md:block">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3.5 h-10 rounded-xl border border-border bg-surface-muted/60 text-xs text-foreground-muted hover:border-primary/50 hover:bg-surface transition-all cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-foreground-muted shrink-0" />
            <span className="truncate">
              Search orders, items, patrons, actions...
            </span>
          </span>
          <kbd className="flex items-center gap-0.5 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-surface border border-border text-foreground-muted shadow-2xs shrink-0">
            <span>⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right Controls: Live status, Date Picker, Help, Theme Toggle, Notifications, User */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Live SSE / Status pill */}
        <div
          title={
            isConnected
              ? "Real-time sync active (SSE)"
              : "Reconnecting to live event feed..."
          }
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-surface-muted/60 text-[11px] font-medium text-foreground-muted select-none"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected
                ? "bg-primary animate-pulse"
                : "bg-danger animate-ping"
            }`}
          />
          <span className="text-[10px] font-mono uppercase tracking-wider font-semibold">
            {isConnected ? "LIVE" : "SYNC"}
          </span>
        </div>

        {/* Date Range Picker */}
        <div className="hidden lg:block">
          <DateRangePicker />
        </div>

        {/* Keyboard shortcut help button */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard shortcuts (?)"
          aria-label="Keyboard shortcuts"
          className="p-2 rounded-xl border border-border bg-surface text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Theme Toggle Button */}
        <ThemeToggle />

        {/* Notification Center */}
        <NotificationCenter />

        {/* User Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 p-1 pl-2 rounded-xl border border-border bg-surface hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-primary-tint text-primary-text border border-primary/20 flex items-center justify-center text-xs font-bold">
              {user?.email?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="hidden sm:flex flex-col text-left max-w-[120px]">
              <span className="text-xs font-semibold text-foreground truncate leading-tight">
                {user?.customer?.name || user?.email?.split("@")[0] || "Admin"}
              </span>
              <span className="text-[10px] text-foreground-muted uppercase tracking-wider leading-none">
                {user?.roles?.[0] || "ADMIN"}
              </span>
            </div>
          </button>

          {userMenuOpen && (
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 z-40 bg-transparent cursor-default border-0 outline-none w-full h-full"
                onClick={() => setUserMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-surface border border-border shadow-xl z-50 p-2 text-xs divide-y divide-border animate-in fade-in duration-150">
                <div className="p-2">
                  <p className="font-semibold text-foreground truncate">
                    {user?.customer?.name ||
                      user?.email?.split("@")[0] ||
                      "Admin User"}
                  </p>
                  <p className="text-[11px] text-foreground-muted truncate">
                    {user?.email || "admin@sablecafe.com"}
                  </p>
                  <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary-tint text-primary-text uppercase tracking-wider">
                    {user?.roles?.[0] || "ADMINISTRATOR"}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-foreground-muted" />
                    <span>Profile & Settings</span>
                  </Link>
                </div>

                {/* Theme selector inside user menu */}
                <div className="py-2 px-2">
                  <span className="text-[10px] font-semibold text-foreground-muted uppercase tracking-wider block mb-1.5">
                    Theme Preference
                  </span>
                  <ThemeToggle showMenu />
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      router.push("/login");
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-danger-text hover:bg-danger-tint/30 text-left font-semibold cursor-pointer transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
