import { apiClient } from "./api-client";

export type AnalyticsPeriod = "today" | "7d" | "30d" | "ytd";

export interface AnalyticsQueryPayload {
  period?: AnalyticsPeriod;
  startDate?: string;
  endDate?: string;
}

export interface SalesTimelinePoint {
  date: string;
  day?: string;
  gross: number;
  net: number;
  vat: number;
  orders: number;
}

export interface SalesReport {
  grossSales: number;
  netSales: number;
  vatAmount: number;
  orderCount: number;
  averageTicketValue: number;
  timeline: SalesTimelinePoint[];
}

export interface PaymentChannelBreakdown {
  channel: string;
  label: string;
  amount: number;
  transactionCount: number;
  percentage: number;
  share?: string;
}

export interface PaymentChannelReport {
  channels: PaymentChannelBreakdown[];
  totalAmount: number;
  totalTransactions: number;
}

export interface OperationalSummary {
  grossSalesToday: number;
  netSalesToday: number;
  vatToday: number;
  wasteLossETB: number;
  activeOrdersCount: number;
  totalCreditOutstanding: number;
  creditFacilityTotal: number;
  creditUtilizationRatio: number;
}

/**
 * Fetch authoritative gross revenue, net revenue, 15% statutory VAT remittance,
 * and chronological trajectory (SRS FR-ANL-001, FR-ANL-002).
 */
export async function fetchSalesReport(
  query?: AnalyticsQueryPayload,
): Promise<SalesReport> {
  const params = new URLSearchParams();
  if (query?.period) params.set("period", query.period);
  if (query?.startDate) params.set("startDate", query.startDate);
  if (query?.endDate) params.set("endDate", query.endDate);

  const qs = params.toString();
  const endpoint = `/analytics/sales${qs ? `?${qs}` : ""}`;

  return apiClient<SalesReport>(endpoint, {
    method: "GET",
  });
}

/**
 * Fetch tender channel settlement breakdown across Telebirr, Cash, CBE Birr, and Credit (SRS FR-ANL-003).
 */
export async function fetchPaymentChannelsReport(
  query?: AnalyticsQueryPayload,
): Promise<PaymentChannelReport> {
  const params = new URLSearchParams();
  if (query?.period) params.set("period", query.period);
  if (query?.startDate) params.set("startDate", query.startDate);
  if (query?.endDate) params.set("endDate", query.endDate);

  const qs = params.toString();
  const endpoint = `/analytics/payment-channels${qs ? `?${qs}` : ""}`;

  return apiClient<PaymentChannelReport>(endpoint, {
    method: "GET",
  });
}

/**
 * Fetch cross-subsystem executive dashboard metrics (SRS FR-ANL-004, FR-ANL-007).
 */
export async function fetchOperationalSummary(): Promise<OperationalSummary> {
  return apiClient<OperationalSummary>("/analytics/summary", {
    method: "GET",
  });
}

/**
 * Client-side CSV generator for server sales trajectory dataset.
 */
export function exportSalesCsv(
  timeline: SalesTimelinePoint[],
  filename = "sable-cafe-sales-vat-report.csv",
): void {
  const headers = [
    "Date",
    "Reporting Day",
    "Gross Sales (ETB)",
    "Net Revenue (ETB)",
    "Statutory VAT 15% (ETB)",
    "Orders Handled",
  ];

  const rows = timeline.map((point) => [
    point.date,
    point.day || "",
    point.gross.toFixed(2),
    point.net.toFixed(2),
    point.vat.toFixed(2),
    point.orders.toString(),
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

