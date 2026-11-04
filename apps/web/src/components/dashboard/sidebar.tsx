"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Coffee,
  CreditCard,
  FileText,
  Flame,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  Settings,
  Shield,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useAuth } from "@/context/auth-context";
import { ThemeToggle } from "../ui/theme-toggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "meadow" | "amber" | "rose";
  roles?: string[];
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    group: "Operations",
    items: [
      {
        label: "Orders",
        href: "/orders",
        icon: ShoppingBag,
        badge: 6,
        badgeVariant: "meadow",
      },
      {
        label: "Kitchen KDS",
        href: "/kitchen",
        icon: Flame,
        badge: 4,
        badgeVariant: "amber",
        roles: [
          "OWNER",
          "MANAGER",
          "KITCHEN_STAFF",
          "BARISTA",
          "ADMINISTRATOR",
          "ADMIN",
        ],
      },
      {
        label: "Fast POS",
        href: "/pos",
        icon: Receipt,
        roles: [
          "OWNER",
          "MANAGER",
          "CASHIER",
          "WAITER",
          "ADMINISTRATOR",
          "ADMIN",
        ],
      },
    ],
  },
  {
    group: "Catalog & Supply",
    items: [
      {
        label: "Menu & BOM",
        href: "/menu-admin",
        icon: Coffee,
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Inventory",
        href: "/inventory",
        icon: Package,
        badge: 3,
        badgeVariant: "amber",
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Procurement & POs",
        href: "/procurement",
        icon: Truck,
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
    ],
  },
  {
    group: "Patrons & Credit",
    items: [
      {
        label: "Customers",
        href: "/customers",
        icon: Users,
        roles: ["OWNER", "MANAGER", "CASHIER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Credit Accounts",
        href: "/credit",
        icon: CreditCard,
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Complaints",
        href: "/complaints",
        icon: AlertCircle,
        badge: 1,
        badgeVariant: "rose",
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
    ],
  },
  {
    group: "People & Reports",
    items: [
      {
        label: "Staff Directory",
        href: "/staff",
        icon: Users,
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Reports & Sales",
        href: "/reports",
        icon: FileText,
        roles: ["OWNER", "MANAGER", "ADMINISTRATOR", "ADMIN"],
      },
    ],
  },
  {
    group: "System",
    items: [
      {
        label: "Audit Log",
        href: "/audit",
        icon: Shield,
        roles: ["OWNER", "ADMINISTRATOR", "ADMIN"],
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        roles: ["OWNER", "ADMINISTRATOR", "ADMIN"],
      },
    ],
  },
];

interface SidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  isMobileOpen,
  onMobileClose,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const userRoles = user?.roles?.map((r) => r.toUpperCase()) || [
    "ADMINISTRATOR",
  ];

  const isItemVisible = (item: NavItem) => {
    if (!item.roles) return true;
    return item.roles.some((r) => userRoles.includes(r));
  };

  const badgeStyles = {
    meadow: "bg-primary-tint text-primary-text border-primary/20",
    amber: "bg-warning-tint text-warning-text border-warning/20",
    rose: "bg-danger-tint text-danger-text border-danger/20",
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between select-none bg-surface text-foreground">
      {/* Brand Header: Fixed 64px, sits above scroll area with no overlap */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-border shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 overflow-hidden group"
        >
          <div className="w-9 h-9 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0 border border-primary/20 group-hover:scale-105 transition-transform">
            <Coffee className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="truncate">
              <span className="font-display font-bold text-sm tracking-tight text-foreground block leading-tight">
                Sable Cafe
              </span>
              <span className="text-[10px] font-semibold text-primary-text uppercase tracking-widest block">
                Back-Office
              </span>
            </div>
          )}
        </Link>

        {/* Desktop collapse toggle */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? "Expand sidebar" : "Collapse to rail"}
            className="hidden lg:flex p-1.5 rounded-lg border border-border text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Navigation list: Custom thin scrollbar, 40px items, 10px radius, 3px indicator */}
      <nav className="flex-1 p-3 space-y-5 overflow-y-auto custom-scrollbar">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(isItemVisible);
          if (!visibleItems.length) return null;

          return (
            <div key={group.group} className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-3 text-[11px] font-normal tracking-[0.06em] text-foreground-muted uppercase">
                  {group.group}
                </h3>
              )}
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      title={isCollapsed ? item.label : undefined}
                      className={`relative flex items-center gap-3 px-3 h-10 rounded-[10px] text-xs transition-all duration-150 ${
                        isActive
                          ? "bg-primary-tint text-primary-text font-semibold before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-primary"
                          : "text-foreground hover:bg-surface-muted"
                      } ${isCollapsed ? "justify-center px-0" : ""}`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? "text-primary" : "text-foreground-muted"
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="truncate flex-1">{item.label}</span>
                      )}
                      {!isCollapsed && item.badge && (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold border ${
                            badgeStyles[item.badgeVariant || "meadow"]
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer: User profile, theme toggle, and Sign out button below it */}
      <div className="p-3 border-t border-border bg-surface shrink-0">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-muted border border-border">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary-text flex items-center justify-center font-bold text-xs shrink-0 border border-primary/20">
                  {user?.email?.charAt(0).toUpperCase() || "A"}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-foreground truncate leading-tight">
                    {user?.customer?.name ||
                      user?.email?.split("@")[0] ||
                      "Admin"}
                  </p>
                  <span className="text-[10px] font-medium text-foreground-muted uppercase tracking-wider block">
                    {user?.roles?.[0] || "ADMINISTRATOR"}
                  </span>
                </div>
              </div>
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-foreground-muted hover:text-danger-text hover:bg-danger-tint/30 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              title="Sign out"
              className="p-2 text-foreground-muted hover:text-danger-text hover:bg-danger-tint/30 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 bg-surface border-r border-border transition-all duration-200 ${
          isCollapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Close mobile navigation"
            className="fixed inset-0 z-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200 border-0 cursor-default w-full h-full"
            onClick={onMobileClose}
          />
          <div className="fixed inset-y-0 left-0 z-10 w-72 bg-surface shadow-2xl border-r border-border animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
