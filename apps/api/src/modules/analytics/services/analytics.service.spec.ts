import { describe, expect, it } from "vitest";
import { AnalyticsPeriod } from "../dto";
import {
  AnalyticsService,
  calculateVatBreakdown,
  STATUTORY_VAT_RATE,
} from "./analytics.service";

describe("AnalyticsService", () => {
  describe("Ethiopian Statutory VAT Invariants (15%)", () => {
    it("should accurately calculate net and 15% VAT from gross amount", () => {
      expect(STATUTORY_VAT_RATE).toBe(0.15);

      const result = calculateVatBreakdown(1150);
      expect(result.net).toBe(1000);
      expect(result.vat).toBe(150);
      expect(result.gross).toBe(1150);
      expect(result.gross).toBe(Number((result.net + result.vat).toFixed(2)));
    });

    it("should satisfy Gross = Net + VAT invariant across arbitrary gross amounts", () => {
      const testAmounts = [18400, 21200, 19800, 24500, 32000, 38500, 34200, 99.99, 1500.5];

      for (const gross of testAmounts) {
        const { net, vat, gross: verifiedGross } = calculateVatBreakdown(gross);
        expect(verifiedGross).toBe(Number((net + vat).toFixed(2)));
        // Net should be close to gross / 1.15
        expect(net).toBeCloseTo(gross / 1.15, 1);
        // VAT should be close to net * 0.15
        expect(vat).toBeCloseTo(net * 0.15, 1);
      }
    });
  });

  describe("getSalesReport (Fallback Store)", () => {
    const service = new AnalyticsService(null);

    it("should return 7 days trajectory for default period (7d)", async () => {
      const report = await service.getSalesReport();

      expect(report.timeline).toBeDefined();
      expect(report.timeline.length).toBe(7);
      expect(report.grossSales).toBeGreaterThan(0);
      expect(report.netSales).toBeGreaterThan(0);
      expect(report.vatAmount).toBeGreaterThan(0);
      expect(report.orderCount).toBeGreaterThan(0);
      expect(report.averageTicketValue).toBeGreaterThan(0);

      // Verify mathematical balance
      expect(report.grossSales).toBe(
        Number((report.netSales + report.vatAmount).toFixed(2)),
      );
      expect(report.averageTicketValue).toBe(
        Number((report.grossSales / report.orderCount).toFixed(2)),
      );
    });

    it("should return single-day data when queried for period 'today'", async () => {
      const report = await service.getSalesReport({
        period: AnalyticsPeriod.TODAY,
      });

      expect(report.timeline.length).toBe(1);
      expect(report.grossSales).toBe(34200);
      expect(report.orderCount).toBe(78);
      expect(report.grossSales).toBe(
        Number((report.netSales + report.vatAmount).toFixed(2)),
      );
    });

    it("should return 30 days trajectory when queried for period '30d'", async () => {
      const report = await service.getSalesReport({
        period: AnalyticsPeriod.THIRTY_DAYS,
      });

      expect(report.timeline.length).toBe(30);
      expect(report.grossSales).toBeGreaterThan(500000);
      expect(report.grossSales).toBe(
        Number((report.netSales + report.vatAmount).toFixed(2)),
      );
    });
  });

  describe("getPaymentMethodBreakdown", () => {
    const service = new AnalyticsService(null);

    it("should return breakdown across primary tender channels", async () => {
      const breakdown = await service.getPaymentMethodBreakdown();

      expect(breakdown.channels.length).toBeGreaterThanOrEqual(4);

      const channelCodes = breakdown.channels.map((c) => c.channel);
      expect(channelCodes).toContain("TELEBIRR");
      expect(channelCodes).toContain("CASH");
      expect(channelCodes).toContain("CBE_BIRR");
      expect(channelCodes).toContain("CREDIT");

      // Verify sums
      const sumAmounts = breakdown.channels.reduce((s, c) => s + c.amount, 0);
      const sumTxns = breakdown.channels.reduce(
        (s, c) => s + c.transactionCount,
        0,
      );
      expect(breakdown.totalAmount).toBe(sumAmounts);
      expect(breakdown.totalTransactions).toBe(sumTxns);

      // Verify percentage shares sum up to ~100%
      const sumPercentage = breakdown.channels.reduce(
        (s, c) => s + c.percentage,
        0,
      );
      expect(sumPercentage).toBeCloseTo(100, 0);
    });
  });

  describe("getOperationalSummary", () => {
    const service = new AnalyticsService(null);

    it("should return operational and financial KPIs", async () => {
      const summary = await service.getOperationalSummary();

      expect(summary.grossSalesToday).toBe(34200);
      expect(summary.grossSalesToday).toBe(
        Number((summary.netSalesToday + summary.vatToday).toFixed(2)),
      );
      expect(summary.wasteLossETB).toBe(5450);
      expect(summary.activeOrdersCount).toBe(5);
      expect(summary.totalCreditOutstanding).toBe(96300);
      expect(summary.creditFacilityTotal).toBe(450000);
      expect(summary.creditUtilizationRatio).toBe(21.4);
    });
  });

  describe("Database Aggregation Mode", () => {
    it("should aggregate orders and calculate 15% VAT when DB rows exist", async () => {
      const mockDb = {
        select: () => ({
          from: () => ({
            where: () =>
              Promise.resolve([
                {
                  id: "ord-1",
                  totalAmount: "2300.00",
                  status: "DELIVERED",
                  createdAt: new Date("2026-10-28T10:00:00Z"),
                },
                {
                  id: "ord-2",
                  totalAmount: "4600.00",
                  status: "DELIVERED",
                  createdAt: new Date("2026-10-28T14:00:00Z"),
                },
              ]),
          }),
        }),
      };

      const dbService = new AnalyticsService(mockDb as any);
      const report = await dbService.getSalesReport();

      expect(report.timeline.length).toBe(1);
      expect(report.timeline[0]?.gross).toBe(6900);
      expect(report.timeline[0]?.net).toBe(6000);
      expect(report.timeline[0]?.vat).toBe(900);
      expect(report.timeline[0]?.orders).toBe(2);
      expect(report.grossSales).toBe(6900);
      expect(report.netSales).toBe(6000);
      expect(report.vatAmount).toBe(900);
      expect(report.orderCount).toBe(2);
      expect(report.averageTicketValue).toBe(3450);
    });
  });
});

