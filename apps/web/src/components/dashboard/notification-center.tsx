"use client";

import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCheck,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export interface DashboardNotification {
  id: string;
  type: "ORDER" | "LOW_STOCK" | "PAYMENT_FAILED" | "COMPLAINT";
  title: string;
  description: string;
  timestamp: string;
  href: string;
  isRead: boolean;
}

const INITIAL_NOTIFICATIONS: DashboardNotification[] = [
  {
    id: "notif-1",
    type: "ORDER",
    title: "New Order #ORD-9799",
    description: "Table 4 — 2x Pour Over, 1x Chechebsa",
    timestamp: "2 mins ago",
    href: "/orders",
    isRead: false,
  },
  {
    id: "notif-2",
    type: "LOW_STOCK",
    title: "Critical Stock Warning",
    description: "Barista Oat Milk reached 6 cartons (threshold: 12)",
    timestamp: "18 mins ago",
    href: "/inventory",
    isRead: false,
  },
  {
    id: "notif-3",
    type: "COMPLAINT",
    title: "New High Severity Ticket",
    description: "Ato Berhanu: 35 min delay on pour-over",
    timestamp: "1 hour ago",
    href: "/complaints",
    isRead: false,
  },
  {
    id: "notif-4",
    type: "PAYMENT_FAILED",
    title: "Credit Overdue Alert",
    description: "Selamawit Kebede balance ETB 14,200 exceeded terms",
    timestamp: "3 hours ago",
    href: "/credit",
    isRead: true,
  },
];

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<DashboardNotification[]>(
    INITIAL_NOTIFICATIONS,
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
  };

  const getIcon = (type: DashboardNotification["type"]) => {
    switch (type) {
      case "ORDER":
        return <ShoppingBag className="w-4 h-4 text-primary" />;
      case "LOW_STOCK":
        return <AlertTriangle className="w-4 h-4 text-warning-text" />;
      case "COMPLAINT":
        return <AlertCircle className="w-4 h-4 text-danger-text" />;
      case "PAYMENT_FAILED":
        return <CreditCard className="w-4 h-4 text-danger-text" />;
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl border border-border bg-surface text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications menu"
            className="fixed inset-0 z-40 bg-transparent cursor-default border-0 outline-none w-full h-full"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-surface border border-border shadow-2xl z-50 overflow-hidden animate-in fade-in duration-150">
            {/* Header */}
            <div className="p-3.5 border-b border-border flex items-center justify-between bg-surface-muted/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-danger-tint text-danger-text text-[10px] font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[11px] font-semibold text-primary-text hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-border/60 custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-foreground-muted">
                  No notifications at this time.
                </div>
              ) : (
                notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => {
                      markAsRead(n.id);
                      setIsOpen(false);
                    }}
                    className={`block p-3.5 transition-colors hover:bg-surface-muted ${
                      !n.isRead ? "bg-primary-tint/20" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-surface-muted flex items-center justify-center shrink-0 mt-0.5 border border-border">
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-foreground truncate">
                            {n.title}
                          </p>
                          <span className="text-[10px] text-foreground-muted shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-foreground-muted mt-0.5 leading-snug line-clamp-2">
                          {n.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
