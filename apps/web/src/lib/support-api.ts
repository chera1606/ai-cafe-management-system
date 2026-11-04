import { apiClient } from "./api-client";
import type { Complaint } from "../services/mock-data";

export type SupportTicketCategory =
  | "FOOD_QUALITY"
  | "SERVICE"
  | "DELIVERY"
  | "BILLING"
  | "OTHER"
  | "SERVICE_DELAY"
  | "INCORRECT_ORDER"
  | "AMBIANCE";

export type SupportTicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type SupportTicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export interface SupportTicketMessage {
  id: string;
  ticketId: string;
  senderUserId?: string | null;
  senderName?: string | null;
  senderType: "CUSTOMER" | "STAFF" | "SYSTEM";
  message: string;
  isInternalOnly: boolean;
  createdAt: string;
}

export interface SupportTicketEntity {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName?: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  orderId?: string | null;
  orderNumber?: string | null;
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  assignedToUserId?: string | null;
  assignedToName?: string | null;
  resolutionNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  messages?: SupportTicketMessage[];
}

export interface SupportTicketListResponse {
  tickets: SupportTicketEntity[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateTicketPayload {
  customerId: string;
  orderId?: string;
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority?: SupportTicketPriority;
}

export interface UpdateTicketStatusPayload {
  status: SupportTicketStatus;
  resolutionNotes?: string;
  assignedToUserId?: string;
}

export interface AddTicketMessagePayload {
  message: string;
  isInternalOnly?: boolean;
  senderType?: "CUSTOMER" | "STAFF" | "SYSTEM";
}

export interface SupportTicketQuery {
  status?: SupportTicketStatus;
  category?: SupportTicketCategory;
  priority?: SupportTicketPriority;
  customerId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Maps a backend SupportTicketEntity to the frontend Complaint model.
 */
export function mapTicketToComplaint(ticket: SupportTicketEntity): Complaint {
  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    customerName: ticket.customerName ?? "Valued Patron",
    customerContact:
      ticket.customerPhone || ticket.customerEmail || "No contact info",
    orderNumber: ticket.orderNumber ?? (ticket.orderId ? `ORD-${ticket.orderId.slice(0, 4).toUpperCase()}` : undefined),
    category: ticket.category as Complaint["category"],
    severity: ticket.priority,
    status: ticket.status,
    subject: ticket.subject,
    details: ticket.description,
    createdAt: typeof ticket.createdAt === "string" ? ticket.createdAt : new Date(ticket.createdAt).toISOString(),
    assignedTo: ticket.assignedToName ?? undefined,
    resolutionNotes: ticket.resolutionNotes ?? undefined,
  };
}

/**
 * Fetch staff support ticket queue with optional filters (FR-SUP-003).
 */
export async function fetchTickets(
  query?: SupportTicketQuery,
): Promise<SupportTicketListResponse> {
  const params = new URLSearchParams();
  if (query?.status) params.set("status", query.status);
  if (query?.category) params.set("category", query.category);
  if (query?.priority) params.set("priority", query.priority);
  if (query?.customerId) params.set("customerId", query.customerId);
  if (query?.search?.trim()) params.set("search", query.search.trim());
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));

  const qs = params.toString();
  const endpoint = `/support/tickets${qs ? `?${qs}` : ""}`;

  return apiClient<SupportTicketListResponse>(endpoint, {
    method: "GET",
  });
}

/**
 * Fetch single ticket by ID with full thread (FR-SUP-001, FR-SUP-005).
 */
export async function fetchTicketById(id: string): Promise<SupportTicketEntity> {
  return apiClient<SupportTicketEntity>(`/support/tickets/${id}`, {
    method: "GET",
  });
}

/**
 * Submit a customer support complaint or inquiry (FR-SUP-001, FR-SUP-002).
 */
export async function createTicket(
  payload: CreateTicketPayload,
): Promise<SupportTicketEntity> {
  return apiClient<SupportTicketEntity>("/support/tickets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Transition ticket status and update resolution notes (FR-SUP-003, FR-SUP-005).
 */
export async function updateTicketStatus(
  id: string,
  payload: UpdateTicketStatusPayload,
): Promise<SupportTicketEntity> {
  return apiClient<SupportTicketEntity>(`/support/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Add communication response or internal staff note (FR-SUP-005).
 */
export async function addTicketMessage(
  ticketId: string,
  payload: AddTicketMessagePayload,
): Promise<SupportTicketMessage> {
  return apiClient<SupportTicketMessage>(`/support/tickets/${ticketId}/messages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

