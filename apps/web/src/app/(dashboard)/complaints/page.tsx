"use client";

import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Send,
  User,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { SideDrawer } from "@/components/ui/side-drawer";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/formatters";
import { dashboardService } from "@/services/dashboard-service";
import type { Complaint } from "@/services/mock-data";

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null,
  );
  const [responseText, setResponseText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await dashboardService.getComplaints();
      setComplaints(data);
    } catch (e) {
      toast.error("Failed to load customer tickets");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleUpdateStatus = async (
    id: string,
    newStatus: Complaint["status"],
    notes?: string,
  ) => {
    try {
      const updated = await dashboardService.updateComplaintStatus(
        id,
        newStatus,
        notes,
      );
      setComplaints((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c)),
      );
      if (selectedComplaint?.id === updated.id) {
        setSelectedComplaint(updated);
      }
      toast.success(`Ticket ${updated.ticketNumber} moved to ${newStatus}`);
    } catch (e) {
      toast.error("Failed to update ticket status");
    }
  };

  const handleSendResponse = () => {
    if (!selectedComplaint || !responseText.trim()) return;
    handleUpdateStatus(
      selectedComplaint.id,
      "RESOLVED",
      `Resolution: ${responseText.trim()}`,
    );
    setResponseText("");
  };

  const columns: Complaint["status"][] = [
    "OPEN",
    "IN_PROGRESS",
    "RESOLVED",
    "CLOSED",
  ];

  const getNextBumpStatus = (
    current: Complaint["status"],
  ): { target: Complaint["status"]; label: string } | null => {
    switch (current) {
      case "OPEN":
        return { target: "IN_PROGRESS", label: "Start Progress" };
      case "IN_PROGRESS":
        return { target: "RESOLVED", label: "Resolve" };
      case "RESOLVED":
        return { target: "CLOSED", label: "Close Ticket" };
      case "CLOSED":
        return { target: "OPEN", label: "Reopen" };
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-forest dark:text-white tracking-tight">
            Customer Service & Feedback Tickets
          </h1>
          <p className="text-xs text-sage dark:text-stone-400 mt-1">
            Guest incident tracking, delayed service escalations, and resolution
            audit notes.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchComplaints}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] text-xs font-semibold text-forest dark:text-stone-200 hover:bg-stone-50 transition cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* 4 Status Kanban Columns with Drag & Drop */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {columns.map((colStatus) => {
          const colItems = complaints.filter((c) => c.status === colStatus);
          const isOver = draggedOverCol === colStatus;

          return (
            <div
              key={colStatus}
              className={`space-y-3 p-2 rounded-2xl transition-all ${
                isOver
                  ? "bg-meadow-tint/20 ring-2 ring-meadow/50"
                  : "bg-transparent"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (draggedOverCol !== colStatus) setDraggedOverCol(colStatus);
              }}
              onDragLeave={(e) => {
                // only reset if leaving this container
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setDraggedOverCol(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDraggedOverCol(null);
                const ticketId = e.dataTransfer.getData("text/plain");
                if (ticketId) {
                  const item = complaints.find((c) => c.id === ticketId);
                  if (item && item.status !== colStatus) {
                    handleUpdateStatus(ticketId, colStatus);
                  }
                }
              }}
            >
              <div className="p-3 rounded-2xl bg-white dark:bg-[#1b2820] border border-border dark:border-[#283a2d] flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      colStatus === "OPEN"
                        ? "bg-rose-500"
                        : colStatus === "IN_PROGRESS"
                          ? "bg-amber-500"
                          : colStatus === "RESOLVED"
                            ? "bg-meadow"
                            : "bg-stone-400"
                    }`}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-forest dark:text-white">
                    {colStatus.replace("_", " ")}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-xs font-bold tabular-nums">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-3 min-h-[120px]">
                {colItems.map((ticket) => {
                  const bumpAction = getNextBumpStatus(ticket.status);

                  return (
                    <div
                      key={ticket.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", ticket.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onClick={() => setSelectedComplaint(ticket)}
                      className="p-4 rounded-2xl bg-white dark:bg-[#1b2820] border border-border dark:border-[#283a2d] hover:border-meadow shadow-xs transition-all cursor-pointer space-y-2.5 active:cursor-grabbing"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-forest dark:text-white">
                          {ticket.ticketNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            ticket.severity === "HIGH" ||
                            ticket.severity === "URGENT"
                              ? "bg-rose-50 text-rose-600"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {ticket.severity}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs text-forest dark:text-stone-200 leading-snug">
                        {ticket.subject}
                      </h4>

                      <p className="text-[11px] text-sage line-clamp-2 leading-relaxed">
                        {ticket.details}
                      </p>

                      <div className="pt-2 border-t border-border/60 dark:border-[#283a2d] flex items-center justify-between text-[11px] text-sage">
                        <span className="truncate max-w-[130px]">
                          {ticket.customerName}
                        </span>
                        {ticket.orderNumber && (
                          <span className="font-mono font-semibold text-forest dark:text-white">
                            {ticket.orderNumber}
                          </span>
                        )}
                      </div>

                      {/* Quick Column Bump Button */}
                      {bumpAction && (
                        <div
                          className="pt-2 flex justify-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateStatus(ticket.id, bumpAction.target)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-50 hover:bg-meadow-tint/40 dark:bg-stone-800 dark:hover:bg-[#233527] border border-border dark:border-[#283a2d] text-[10px] font-semibold text-forest dark:text-stone-200 transition cursor-pointer"
                          >
                            <span>{bumpAction.label}</span>
                            {ticket.status === "CLOSED" ? (
                              <RotateCcw className="w-3 h-3 text-sage" />
                            ) : ticket.status === "RESOLVED" ? (
                              <Check className="w-3 h-3 text-meadow" />
                            ) : (
                              <ArrowRight className="w-3 h-3 text-meadow" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {colItems.length === 0 && (
                  <div className="p-6 rounded-2xl border border-dashed border-border/80 dark:border-[#283a2d] text-center text-xs text-sage/70">
                    Drag ticket here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Complaint Detail & Resolution Drawer */}
      <SideDrawer
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        title={
          selectedComplaint
            ? `Ticket ${selectedComplaint.ticketNumber}`
            : "Incident Detail"
        }
        subtitle={selectedComplaint?.subject}
      >
        {selectedComplaint && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 dark:bg-[#141f18] border border-border dark:border-[#283a2d]">
              <div>
                <span className="text-[10px] text-sage uppercase font-bold block">
                  Status
                </span>
                <StatusBadge status={selectedComplaint.status} />
              </div>
              <div className="text-right">
                <span className="text-[10px] text-sage uppercase font-bold block">
                  Severity
                </span>
                <span className="font-bold text-rose-600">
                  {selectedComplaint.severity}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-border dark:border-[#283a2d] space-y-2">
              <h3 className="font-bold text-forest dark:text-white">
                Patron Description
              </h3>
              <p className="text-sage leading-relaxed">
                {selectedComplaint.details}
              </p>
              <div className="pt-2 text-[11px] text-stone-400">
                Filed by: {selectedComplaint.customerName} (
                {selectedComplaint.customerContact})
                {selectedComplaint.orderNumber &&
                  ` · Linked to Order #${selectedComplaint.orderNumber}`}
              </div>
            </div>

            {selectedComplaint.resolutionNotes && (
              <div className="p-4 rounded-2xl bg-meadow-tint/30 border border-meadow/30 space-y-1">
                <span className="font-bold text-meadow-dark block">
                  Resolution Audit Record:
                </span>
                <p className="text-forest dark:text-stone-200">
                  {selectedComplaint.resolutionNotes}
                </p>
              </div>
            )}

            {/* Status Transition Action Buttons */}
            <div className="p-3 rounded-2xl border border-border dark:border-[#283a2d] space-y-2">
              <span className="font-bold text-[11px] text-forest dark:text-white block">
                Workflow Actions (FR-SUP-003)
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedComplaint.status !== "IN_PROGRESS" &&
                  selectedComplaint.status !== "CLOSED" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateStatus(selectedComplaint.id, "IN_PROGRESS")
                      }
                      className="px-3 py-1.5 rounded-xl border border-border dark:border-[#283a2d] bg-stone-50 dark:bg-stone-800 text-forest dark:text-white font-medium hover:bg-stone-100 transition cursor-pointer"
                    >
                      Move to In Progress
                    </button>
                  )}
                {selectedComplaint.status === "RESOLVED" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateStatus(selectedComplaint.id, "CLOSED")
                    }
                    className="px-3 py-1.5 rounded-xl bg-forest text-white font-medium hover:bg-forest/90 transition cursor-pointer"
                  >
                    Close Ticket
                  </button>
                )}
                {selectedComplaint.status === "CLOSED" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateStatus(selectedComplaint.id, "OPEN")
                    }
                    className="px-3 py-1.5 rounded-xl border border-border dark:border-[#283a2d] bg-stone-50 dark:bg-stone-800 text-forest dark:text-white font-medium hover:bg-stone-100 transition cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reopen Ticket</span>
                  </button>
                )}
              </div>
            </div>

            {/* Resolution Composer */}
            {selectedComplaint.status !== "RESOLVED" &&
              selectedComplaint.status !== "CLOSED" && (
                <div className="space-y-2 pt-2">
                  <label className="block font-bold text-forest dark:text-white">
                    Compose Resolution Note
                  </label>
                  <textarea
                    rows={3}
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    placeholder="Record corrective actions taken (e.g. dish remade, credit refund processed)..."
                    className="w-full p-2.5 rounded-xl border border-border dark:border-[#283a2d] bg-stone-50 dark:bg-[#141f18]"
                  />
                  <button
                    type="button"
                    onClick={handleSendResponse}
                    disabled={!responseText.trim()}
                    className="w-full py-2.5 rounded-xl bg-meadow hover:bg-meadow-alt text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Mark Resolved with Note</span>
                  </button>
                </div>
              )}
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
