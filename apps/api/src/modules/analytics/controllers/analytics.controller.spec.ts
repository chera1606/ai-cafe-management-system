import { describe, expect, it, vi } from "vitest";
import { AnalyticsPeriod } from "../dto";
import { AnalyticsController } from "./analytics.controller";

describe("AnalyticsController", () => {
  const mockService = {
    getSalesReport: vi.fn(),
    getPaymentMethodBreakdown: vi.fn(),
    getOperationalSummary: vi.fn(),
  };

  const controller = new AnalyticsController(mockService as any);

  it("should delegate sales report retrieval to AnalyticsService", async () => {
    const mockReport = {
      grossSales: 18400,
      netSales: 16000,
      vatAmount: 2400,
      orderCount: 42,
      averageTicketValue: 438.1,
      timeline: [],
    };
    mockService.getSalesReport.mockResolvedValueOnce(mockReport);

    const result = await controller.getSalesReport({
      period: AnalyticsPeriod.SEVEN_DAYS,
    });
    expect(result).toBe(mockReport);
    expect(mockService.getSalesReport).toHaveBeenCalledWith({
      period: AnalyticsPeriod.SEVEN_DAYS,
    });
  });

  it("should delegate payment channel report retrieval to AnalyticsService", async () => {
    const mockChannels = {
      channels: [],
      totalAmount: 187900,
      totalTransactions: 391,
    };
    mockService.getPaymentMethodBreakdown.mockResolvedValueOnce(mockChannels);

    const result = await controller.getPaymentChannels({});
    expect(result).toBe(mockChannels);
    expect(mockService.getPaymentMethodBreakdown).toHaveBeenCalledWith({});
  });

  it("should delegate operational summary retrieval to AnalyticsService", async () => {
    const mockSummary = {
      grossSalesToday: 34200,
      netSalesToday: 29739.13,
      vatToday: 4460.87,
      wasteLossETB: 5450,
      activeOrdersCount: 5,
      totalCreditOutstanding: 96300,
      creditFacilityTotal: 450000,
      creditUtilizationRatio: 21.4,
    };
    mockService.getOperationalSummary.mockResolvedValueOnce(mockSummary);

    const result = await controller.getOperationalSummary();
    expect(result).toBe(mockSummary);
    expect(mockService.getOperationalSummary).toHaveBeenCalled();
  });
});

