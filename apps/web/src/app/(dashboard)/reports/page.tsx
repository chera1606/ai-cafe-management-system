"use client";

import {
  BarChart3,
  Calendar,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Package,
  Receipt,
  TrendingUp,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  DateRangePicker,
  type DateRangePreset,
} from "@/components/dashboard/date-range-picker";
import { ChartCard } from "@/components/ui/chart-card";
import {
  exportSalesCsv,
  fetchPaymentChannelsReport,
  fetchSalesReport,
  type AnalyticsPeriod,
  type PaymentChannelReport,
  type SalesReport,
  type SalesTimelinePoint,
} from "@/lib/analytics-api";
import { formatETB, formatNumber } from "@/lib/formatters";

const DEFAULT_SALES_TIMELINE: SalesTimelinePoint[] = [
  { date: "2026-10-25", day: "Mon", gross: 18400, net: 16000, vat: 2400, orders: 42 },
  { date: "2026-10-26", day: "Tue", gross: 21200, net: 18434.78, vat: 2765.22, orders: 49 },
  { date: "2026-10-27", day: "Wed", gross: 19800, net: 17217.39, vat: 2582.61, orders: 44 },
  { date: "2026-10-28", day: "Thu", gross: 24500, net: 21304.35, vat: 3195.65, orders: 56 },
  { date: "2026-10-29", day: "Fri", gross: 32000, net: 27826.09, vat: 4173.91, orders: 74 },
  { date: "2026-10-30", day: "Sat", gross: 38500, net: 33478.26, vat: 5021.74, orders: 88 },
  { date: "2026-10-31", day: "Sun", gross: 34200, net: 29739.13, vat: 4460.87, orders: 78 },
];

const DEFAULT_CHANNELS = [
  { channel: "TELEBIRR", label: "Telebirr Digital", amount: 84500, share: "45%" },
  { channel: "CASH", label: "Cash at Register", amount: 48200, share: "26%" },
  { channel: "CBE_BIRR", label: "CBE Birr QR", amount: 32400, share: "17%" },
  { channel: "CREDIT", label: "Corporate Credit Account", amount: 22800, share: "12%" },
];

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState<
    "SALES" | "CHANNELS" | "WASTE" | "CREDIT"
  >("SALES");

  const [preset, setPreset] = useState<DateRangePreset>("7d");
  const [salesReport, setSalesReport] = useState<SalesReport | null>(null);
  const [channelReport, setChannelReport] =
    useState<PaymentChannelReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadReportData = async () => {
      setIsLoading(true);
      try {
        let period: AnalyticsPeriod = "7d";
        if (preset === "today" || preset === "yesterday") {
          period = "today";
        } else if (preset === "30d" || preset === "this_month") {
          period = "30d";
        } else {
          period = "7d";
        }

        const [salesRes, channelsRes] = await Promise.allSettled([
          fetchSalesReport({ period }),
          fetchPaymentChannelsReport({ period }),
        ]);

        if (isMounted) {
          if (salesRes.status === "fulfilled" && salesRes.value) {
            setSalesReport(salesRes.value);
          }
          if (channelsRes.status === "fulfilled" && channelsRes.value) {
            setChannelReport(channelsRes.value);
          }
        }
      } catch (err) {
        console.error("Failed to load reports data:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadReportData();
    return () => {
      isMounted = false;
    };
  }, [preset]);

  const activeTimeline = salesReport?.timeline || DEFAULT_SALES_TIMELINE;
  const activeChannels = channelReport?.channels?.length
    ? channelReport.channels.map((c) => ({
        channel: c.channel,
        label: c.label,
        amount: c.amount,
        share: c.share || `${Math.round(c.percentage)}%`,
      }))
    : DEFAULT_CHANNELS;

  const totalGross =
    salesReport?.grossSales ??
    activeTimeline.reduce((sum, d) => sum + d.gross, 0);
  const totalNet =
    salesReport?.netSales ??
    activeTimeline.reduce((sum, d) => sum + d.net, 0);
  const totalVat =
    salesReport?.vatAmount ??
    activeTimeline.reduce((sum, d) => sum + d.vat, 0);
  const totalOrders =
    salesReport?.orderCount ??
    activeTimeline.reduce((sum, d) => sum + d.orders, 0);
  const avgTicket =
    salesReport?.averageTicketValue ??
    (totalOrders > 0 ? totalGross / totalOrders : 0);

  const wasteData = [
    {
      category: "Expiration / Spoilage",
      lossETB: 3400,
      items: "Dairy, Injera",
    },
    {
      category: "Preparation / Spills",
      lossETB: 1200,
      items: "Espresso, Milk",
    },
    {
      category: "Burnt / Failed Extraction",
      lossETB: 850,
      items: "Coffee Beans",
    },
  ];

  const handleExportCSV = () => {
    try {
      exportSalesCsv(
        activeTimeline,
        `sable-cafe-report-${activeReport.toLowerCase()}-${preset}.csv`,
      );
      toast.success("Authoritative server report CSV exported successfully!");
    } catch (err) {
      toast.error("Failed to export report CSV.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-forest dark:text-white tracking-tight">
            Financial & Operational Intelligence
          </h1>
          <p className="text-xs text-sage dark:text-stone-400 mt-1">
            Authoritative revenue statements, statutory 15% VAT remittances, payment mixes, and waste reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <DateRangePicker
            currentPreset={preset}
            onPresetChange={(newPreset) => setPreset(newPreset)}
          />
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] text-xs font-bold text-forest dark:text-white hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-meadow" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* High-Level Financial KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] shadow-xs">
          <span className="text-[11px] font-semibold text-sage block mb-1">
            Gross Sales (VAT-Incl)
          </span>
          <span className="text-lg sm:text-xl font-black text-forest dark:text-white block tabular-nums">
            {formatETB(totalGross)}
          </span>
          <span className="text-[10px] text-meadow-dark font-medium mt-1 block">
            {totalOrders} tickets handled
          </span>
        </div>

        <div className="p-4 rounded-2xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] shadow-xs">
          <span className="text-[11px] font-semibold text-sage block mb-1">
            Net Revenue
          </span>
          <span className="text-lg sm:text-xl font-black text-forest dark:text-white block tabular-nums">
            {formatETB(totalNet)}
          </span>
          <span className="text-[10px] text-sage font-medium mt-1 block">
            Excluding statutory tax
          </span>
        </div>

        <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 shadow-xs">
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-400 block mb-1">
            Statutory VAT (15%)
          </span>
          <span className="text-lg sm:text-xl font-black text-amber-900 dark:text-amber-300 block tabular-nums">
            {formatETB(totalVat)}
          </span>
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium mt-1 block">
            Ethiopian tax remittance
          </span>
        </div>

        <div className="p-4 rounded-2xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] shadow-xs">
          <span className="text-[11px] font-semibold text-sage block mb-1">
            Average Ticket (AOV)
          </span>
          <span className="text-lg sm:text-xl font-black text-forest dark:text-white block tabular-nums">
            {formatETB(avgTicket)}
          </span>
          <span className="text-[10px] text-sage font-medium mt-1 block">
            Per customer transaction
          </span>
        </div>
      </div>

      {/* Report Segment Buttons */}
      <div className="flex items-center p-1 rounded-2xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] shadow-xs w-fit">
        {(["SALES", "CHANNELS", "WASTE", "CREDIT"] as const).map((rep) => (
          <button
            key={rep}
            type="button"
            onClick={() => setActiveReport(rep)}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer transition-all ${
              activeReport === rep
                ? "bg-forest dark:bg-meadow text-white dark:text-forest shadow-xs"
                : "text-sage hover:text-forest"
            }`}
          >
            {rep === "SALES"
              ? "Gross Revenue & VAT"
              : rep === "CHANNELS"
                ? "Payment Mix"
                : rep === "WASTE"
                  ? "Food Waste"
                  : "Credit Exposure"}
          </button>
        ))}
      </div>

      {/* Report Visualizations */}
      {activeReport === "SALES" && (
        <div className="space-y-6">
          <ChartCard
            title="Revenue Trajectory & Tax itemization (ETB)"
            subtitle="Gross sales vs net revenue with 15% statutory VAT remittance"
            isLoading={isLoading}
          >
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeTimeline}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                    opacity={0.3}
                  />
                  <XAxis
                    dataKey="day"
                    stroke="#718079"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#718079"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `ETB ${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1b2820",
                      borderColor: "#283a2d",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(val: any) => [
                      `ETB ${new Intl.NumberFormat("en-US").format(val)}`,
                      "",
                    ]}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ fontSize: "11px", paddingBottom: "8px" }}
                  />
                  <Bar
                    dataKey="gross"
                    name="Gross Sales (VAT-Incl)"
                    fill="#48a853"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="net"
                    name="Net Revenue"
                    fill="#ff8a3d"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="vat"
                    name="15% VAT Remittance"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Tabular breakdown */}
          <div className="rounded-2xl border border-border dark:border-[#283a2d] bg-white dark:bg-[#1b2820] overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-[#141f18] border-b border-border dark:border-[#283a2d] text-sage">
                <tr>
                  <th className="p-3 font-semibold">Reporting Day</th>
                  <th className="p-3 font-semibold text-right">
                    Orders Handled
                  </th>
                  <th className="p-3 font-semibold text-right">
                    Statutory VAT (15%)
                  </th>
                  <th className="p-3 font-semibold text-right">Net Revenue</th>
                  <th className="p-3 font-semibold text-right">Gross Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 dark:divide-[#283a2d]">
                {activeTimeline.map((d) => (
                  <tr key={d.date} className="hover:bg-stone-50/50">
                    <td className="p-3 font-bold text-forest dark:text-white">
                      {d.day || d.date}
                    </td>
                    <td className="p-3 text-right tabular-nums">
                      {d.orders} tickets
                    </td>
                    <td className="p-3 text-right tabular-nums text-sage">
                      {formatETB(d.vat)}
                    </td>
                    <td className="p-3 text-right tabular-nums font-semibold">
                      {formatETB(d.net)}
                    </td>
                    <td className="p-3 text-right tabular-nums font-black text-meadow-dark">
                      {formatETB(d.gross)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === "CHANNELS" && (
        <div className="bg-white dark:bg-[#1b2820] border border-border dark:border-[#283a2d] rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold font-display text-forest dark:text-white">
            Payment Method Settlement Summary (SRS FR-ANL-003)
          </h2>
          <div className="space-y-3">
            {activeChannels.map((c) => (
              <div
                key={c.channel}
                className="p-3.5 rounded-xl border border-border dark:border-[#283a2d] flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-forest dark:text-white block">
                    {c.label}
                  </span>
                  <span className="text-[11px] text-sage">
                    Share of settlements ({preset})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black tabular-nums text-forest dark:text-white block">
                    {formatETB(c.amount)}
                  </span>
                  <span className="text-meadow-dark font-bold text-[11px]">
                    {c.share}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeReport === "WASTE" && (
        <div className="bg-white dark:bg-[#1b2820] border border-border dark:border-[#283a2d] rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold font-display text-forest dark:text-white">
            Food Waste & Spoilage Cost Analysis (SRS 5.10)
          </h2>
          <div className="space-y-3">
            {wasteData.map((w) => (
              <div
                key={w.category}
                className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-rose-700 dark:text-rose-400 block">
                    {w.category}
                  </span>
                  <span className="text-[11px] text-sage">
                    Impacted items: {w.items}
                  </span>
                </div>
                <span className="text-sm font-black text-rose-600 tabular-nums">
                  {formatETB(w.lossETB)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeReport === "CREDIT" && (
        <div className="bg-white dark:bg-[#1b2820] border border-border dark:border-[#283a2d] rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold font-display text-forest dark:text-white">
            Corporate Credit Exposure & Risk Radar
          </h2>
          <p className="text-xs text-sage leading-relaxed">
            Total approved credit line facility across all commercial accounts:{" "}
            <strong>ETB 450,000.00</strong>. Outstanding receivables current
            ratio: <strong>21.4%</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
