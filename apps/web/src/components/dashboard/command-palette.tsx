"use client";

import { Command as CmdkCommand } from "cmdk";
import {
  AlertCircle,
  Coffee,
  CreditCard,
  FileText,
  Flame,
  LayoutDashboard,
  Package,
  Plus,
  Receipt,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" &&
          !["INPUT", "TEXTAREA", "SELECT"].includes(
            (e.target as HTMLElement)?.tagName,
          ))
      ) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [onClose]);

  if (!isOpen) return null;

  const navigateTo = (path: string) => {
    router.push(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden">
        <CmdkCommand className="w-full flex flex-col">
          {/* Input */}
          <div className="flex items-center px-4 border-b border-border bg-surface">
            <Search className="w-4 h-4 text-foreground-muted mr-2.5 shrink-0" />
            <CmdkCommand.Input
              autoFocus
              placeholder="Type a page, command, order #, or customer name..."
              className="w-full py-3.5 text-xs bg-transparent text-foreground placeholder:text-foreground-muted/60 focus:outline-none"
            />
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-muted text-foreground-muted border border-border">
              Esc
            </kbd>
          </div>

          {/* List */}
          <CmdkCommand.List className="max-h-80 overflow-y-auto p-2 text-xs divide-y divide-border/60 custom-scrollbar">
            <CmdkCommand.Empty className="py-6 text-center text-xs text-foreground-muted">
              No matching pages or actions found.
            </CmdkCommand.Empty>

            {/* Quick Actions */}
            <CmdkCommand.Group
              heading="Quick Actions"
              className="p-1 text-[11px] font-semibold text-foreground-muted uppercase tracking-wider"
            >
              <CmdkCommand.Item
                onSelect={() => navigateTo("/pos")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4 text-primary" />
                <span>New POS Order Ticket</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/kitchen")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Flame className="w-4 h-4 text-accent" />
                <span>Launch Kitchen Display System (KDS)</span>
              </CmdkCommand.Item>
            </CmdkCommand.Group>

            {/* Navigation Pages */}
            <CmdkCommand.Group
              heading="Navigation"
              className="p-1 pt-2 text-[11px] font-semibold text-foreground-muted uppercase tracking-wider"
            >
              <CmdkCommand.Item
                onSelect={() => navigateTo("/dashboard")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-foreground-muted" />
                <span>Overview Dashboard</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/orders")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-foreground-muted" />
                <span>Orders Expediter</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/kitchen")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Flame className="w-4 h-4 text-foreground-muted" />
                <span>Kitchen Display (KDS)</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/pos")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Receipt className="w-4 h-4 text-foreground-muted" />
                <span>Point of Sale (POS)</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/menu-admin")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Coffee className="w-4 h-4 text-foreground-muted" />
                <span>Menu & Recipe Catalog</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/inventory")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Package className="w-4 h-4 text-foreground-muted" />
                <span>Inventory & Raw Ingredients</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/procurement")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Truck className="w-4 h-4 text-foreground-muted" />
                <span>Procurement & Purchase Orders</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/customers")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Users className="w-4 h-4 text-foreground-muted" />
                <span>Customer Registry</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/credit")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <CreditCard className="w-4 h-4 text-foreground-muted" />
                <span>Credit Accounts & Statements</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/complaints")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <AlertCircle className="w-4 h-4 text-foreground-muted" />
                <span>Complaints Resolution</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/staff")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Users className="w-4 h-4 text-foreground-muted" />
                <span>Staff Management</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/reports")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <FileText className="w-4 h-4 text-foreground-muted" />
                <span>Financial & Sales Reports</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/audit")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Shield className="w-4 h-4 text-foreground-muted" />
                <span>Audit Trail Ledger</span>
              </CmdkCommand.Item>
              <CmdkCommand.Item
                onSelect={() => navigateTo("/settings")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-surface-muted cursor-pointer transition-colors"
              >
                <Settings className="w-4 h-4 text-foreground-muted" />
                <span>Store Settings</span>
              </CmdkCommand.Item>
            </CmdkCommand.Group>
          </CmdkCommand.List>
        </CmdkCommand>
      </div>
    </div>
  );
}
