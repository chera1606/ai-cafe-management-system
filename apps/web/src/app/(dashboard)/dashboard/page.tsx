"use client";

import {
  ArrowRight,
  Clock,
  Coffee,
  CreditCard,
  Flame,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/ui/chart-card";
import { KpiCard } from "@/components/ui/kpi-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatElapsedMinutes, formatETB } from "@/lib/formatters";
import {
  type DashboardMetrics,
  dashboardService,
} from "@/services/dashboard-service";
import type { Order } from "@/services/mock-data";

const FULFILLMENT_COLORS: Record<string, string> = {
  "Dine-in": "#48A853",
  "Dine In": "#48A853",
  Takeaway: "#FF8A3D",
  Pickup: "#FF8A3D",
  Delivery: "#2563EB",
};

export default function DashboardOverviewPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [liveOrders, setLiveOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [salesPeriod, setSalesPeriod] = useState("Hourly");
  const [activeDonutIndex, setActiveDonutIndex] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [m, ords] = await Promise.all([
          dashboardService.getDashboardMetrics(),
          dashboardService.getOrders(),
        ]);
        setMetrics(m);
        // Take 6 most recent active/pending orders
        setLiveOrders(
          ords
            .filter((o) =>
              ["PENDING", "CONFIRMED", "PREPARING", "READY"].includes(
                o.orderStatus,
              ),
            )
            .slice(0, 6),
        );
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading || !metrics) {
    const kpiSkeletons = [
      "sales",
      "orders",
      "aov",
      "kitchen",
      "credit",
      "stock",
    ];
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-64 bg-surface-muted rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {kpiSkeletons.map((kpiKey) => (
            <div
              key={`skel-kpi-${kpiKey}`}
              className="h-32 bg-surface-muted rounded-[14px]"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-80 bg-surface-muted rounded-[14px]" />
          <div className="lg:col-span-4 h-80 bg-surface-muted rounded-[14px]" />
        </div>
      </div>
    );
  }

  // Shared Y-axis formatter: ETB 2.5K, 5K, 7.5K, 10K without clipped labels
  const formatYAxis = (v: number) => {
    if (v >= 1000) {
      const k = v / 1000;
      return `ETB ${k % 1 === 0 ? k : k.toFixed(1)}K`;
    }
    return `ETB ${v}`;
  };

  // Custom Area Chart Tooltip
  const CustomSalesTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ payload: { sales: number; orders?: number } }>;
    label?: string;
  }) => {
    if (active && payload && payload.length && payload[0]) {
      const point = payload[0].payload;
      return (
        <div className="rounded-xl bg-surface border border-border p-3 shadow-card text-xs">
          <p className="font-semibold text-foreground">{label}</p>
          <p className="text-primary-text font-bold text-sm mt-1 tabular-nums">
            ETB {new Intl.NumberFormat("en-US").format(point.sales)}
          </p>
          {point.orders !== undefined && (
            <p className="text-foreground-muted text-[11px] mt-0.5">
              {point.orders} orders processed
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Total fulfillment count for center of donut
  const totalFulfillmentOrders = metrics.ordersByFulfillment.reduce(
    (sum, f) => sum + f.count,
    0,
  );

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-semibold font-display text-foreground tracking-tight leading-snug">
            Executive Overview
          </h1>
          <p className="text-xs sm:text-sm text-foreground-muted mt-0.5">
            Real-time financial velocity, live operational feeds, and inventory
            signals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/kitchen"
            className="flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors shadow-2xs"
          >
            <Flame className="w-4 h-4 text-accent" />
            <span>Kitchen KDS</span>
          </Link>
          <Link
            href="/pos"
            className="flex items-center gap-1.5 px-4 h-10 rounded-xl bg-primary-pressed hover:brightness-105 active:scale-[0.98] text-white text-xs font-bold transition-all shadow-xs"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>+ New POS Order</span>
          </Link>
        </div>
      </div>

      {/* 1. KPI Row (All 6 equal height cards, single-line ETB prefix, tabular-nums) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 auto-rows-fr">
        <KpiCard
          title="Today's Sales"
          value={metrics.todaySales}
          formatAs="currency"
          delta={metrics.todaySalesDelta}
          sparklineData={metrics.salesSparkline}
          icon={<TrendingUp className="w-4 h-4 text-primary" />}
        />
        <KpiCard
          title="Orders Today"
          value={metrics.todayOrdersCount}
          delta={metrics.todayOrdersDelta}
          icon={<ShoppingBag className="w-4 h-4 text-info-text" />}
        />
        <KpiCard
          title="Avg Order Value"
          value={metrics.averageOrderValue}
          formatAs="currency"
          delta={metrics.aovDelta}
          icon={<Coffee className="w-4 h-4 text-accent" />}
        />
        <KpiCard
          title="Active in Kitchen"
          value={metrics.activeKitchenOrders}
          subtitle="Tickets in prep"
          href="/kitchen"
          icon={<Flame className="w-4 h-4 text-warning" />}
        />
        <KpiCard
          title="Customer Credit"
          value={metrics.outstandingCreditTotal}
          formatAs="currency"
          subtitle="Awaiting reconciliation"
          href="/credit"
          icon={<CreditCard className="w-4 h-4 text-danger-text" />}
        />
        <KpiCard
          title="Low Stock Items"
          value={metrics.lowStockItemsCount}
          subtitle="Below safety threshold"
          href="/inventory"
          icon={<Package className="w-4 h-4 text-warning-text" />}
        />
      </div>

      {/* 2. Charts & Distribution Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Trend (Area Chart) - 8 Cols */}
        <div className="lg:col-span-8">
          <ChartCard
            title="Hourly Sales Velocity (Today)"
            subtitle="Gross revenue (ETB) and order volume cadence across operating hours"
            periods={["Hourly", "Daily", "Weekly"]}
            activePeriod={salesPeriod}
            onPeriodChange={setSalesPeriod}
          >
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={metrics.hourlySalesVelocity}
                  margin={{ top: 12, right: 16, left: 16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="salesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#48A853"
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="95%"
                        stopColor="#48A853"
                        stopOpacity={0.0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="hour"
                    stroke="var(--foreground-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={6}
                  />
                  <YAxis
                    stroke="var(--foreground-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={formatYAxis}
                    width={72}
                  />
                  <Tooltip
                    content={<CustomSalesTooltip />}
                    cursor={{
                      stroke: "var(--foreground-muted)",
                      strokeWidth: 1,
                      strokeDasharray: "4 4",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#48A853"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#salesGradient)"
                    activeDot={{
                      r: 5,
                      fill: "#48A853",
                      stroke: "var(--surface)",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Fulfillment Breakdown Donut - 4 Cols */}
        <div className="lg:col-span-4">
          <ChartCard
            title="Orders by Fulfilment"
            subtitle="Channel share across active volume"
            periods={[]}
          >
            <div className="relative h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.ordersByFulfillment}
                    dataKey="count"
                    nameKey="channel"
                    cx="50%"
                    cy="50%"
                    innerRadius="68%"
                    outerRadius="88%"
                    paddingAngle={3}
                    onMouseEnter={(_, index) => setActiveDonutIndex(index)}
                    onMouseLeave={() => setActiveDonutIndex(null)}
                  >
                    {metrics.ordersByFulfillment.map((entry, index) => {
                      const color =
                        FULFILLMENT_COLORS[entry.channel] ||
                        (index === 0
                          ? "#48A853"
                          : index === 1
                            ? "#FF8A3D"
                            : "#2563EB");
                      return (
                        <Cell
                          key={`cell-${entry.channel}`}
                          fill={color}
                          opacity={
                            activeDonutIndex === null ||
                            activeDonutIndex === index
                              ? 1
                              : 0.6
                          }
                          className="transition-opacity duration-150 cursor-pointer"
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length && payload[0]) {
                        const data = payload[0].payload;
                        return (
                          <div className="rounded-xl bg-surface border border-border p-2.5 shadow-card text-xs">
                            <span className="font-semibold text-foreground">
                              {data.channel}:{" "}
                            </span>
                            <span className="font-bold text-foreground tabular-nums">
                              {data.count} ({data.percentage}%)
                            </span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Total Orders in center of donut ring */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold font-display text-foreground tabular-nums leading-none">
                  {totalFulfillmentOrders}
                </span>
                <span className="text-[10px] font-medium text-foreground-muted uppercase tracking-wider mt-0.5">
                  Orders Total
                </span>
              </div>
            </div>

            {/* Legend below donut with color dots, labels, counts, and tabular percentages */}
            <div className="mt-3 space-y-2 text-xs border-t border-border/60 pt-3">
              {metrics.ordersByFulfillment.map((f, i) => {
                const color =
                  FULFILLMENT_COLORS[f.channel] ||
                  (i === 0 ? "#48A853" : i === 1 ? "#FF8A3D" : "#2563EB");
                const isHovered = activeDonutIndex === i;

                return (
                  <button
                    key={f.channel}
                    type="button"
                    onMouseEnter={() => setActiveDonutIndex(i)}
                    onMouseLeave={() => setActiveDonutIndex(null)}
                    onFocus={() => setActiveDonutIndex(i)}
                    onBlur={() => setActiveDonutIndex(null)}
                    className={`w-full flex items-center justify-between p-1 rounded-lg transition-colors cursor-pointer text-left border-0 bg-transparent ${
                      isHovered ? "bg-surface-muted" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-foreground font-medium">
                        {f.channel}
                      </span>
                    </div>
                    <span className="font-semibold text-foreground tabular-nums">
                      {f.count} ({f.percentage}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* 3. Live Order Stream & Operational Radars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Orders Feed (SLA Elapsed Timers) - 8 Cols */}
        <div className="lg:col-span-8 rounded-[14px] bg-surface border border-border p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between pb-3.5 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold font-display text-foreground">
                  Live Orders Stream
                </h3>
                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
              </div>
              <p className="text-xs text-foreground-muted mt-0.5">
                Active tickets with SLA elapsed timers and quick expediter
                updates
              </p>
            </div>

            <Link
              href="/orders"
              className="text-xs font-semibold text-primary-text hover:underline flex items-center gap-1"
            >
              <span>View all orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {liveOrders.map((ord) => {
              const elapsed = formatElapsedMinutes(ord.createdAt);
              const isOverdue = elapsed.minutes > 20;
              const isWarning = elapsed.minutes > 10 && !isOverdue;

              return (
                <div
                  key={ord.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-muted transition-colors rounded-xl px-2.5 -mx-2.5"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-surface-muted text-foreground flex flex-col items-center justify-center shrink-0 border border-border">
                      <span className="text-[10px] font-bold">
                        {ord.tableNumber ||
                          (ord.fulfillmentType === "PICKUP" ? "P/U" : "DEL")}
                      </span>
                      <span className="text-[8px] text-foreground-muted">
                        {ord.fulfillmentType.toLowerCase()}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-foreground">
                          {ord.orderNumber}
                        </span>
                        <StatusBadge status={ord.orderStatus} size="sm" />
                      </div>
                      <p className="text-xs text-foreground font-medium mt-0.5 truncate">
                        {ord.lineItems
                          .map((li) => `${li.quantity}x ${li.name}`)
                          .join(", ")}
                      </p>
                      <span className="text-[11px] text-foreground-muted block mt-0.5">
                        Patron: {ord.customerName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {/* Live SLA Timer with semantic tinted pill */}
                    <div
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                        isOverdue
                          ? "bg-danger-tint text-danger-text"
                          : isWarning
                            ? "bg-warning-tint text-warning-text"
                            : "bg-surface-muted text-foreground-muted"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{elapsed.formatted}</span>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-xs text-foreground tabular-nums">
                        {formatETB(ord.total)}
                      </div>
                      <span className="text-[10px] text-foreground-muted">
                        {ord.paymentMethod}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top-Selling Items & AI Signals - 4 Cols */}
        <div className="lg:col-span-4 space-y-6">
          {/* Top Selling Items */}
          <div className="rounded-[14px] bg-surface border border-border p-5 shadow-card">
            <h3 className="text-sm font-bold font-display text-foreground mb-3">
              Top Selling Items
            </h3>
            <div className="space-y-3">
              {metrics.topSellingItems.map((item, idx) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground truncate max-w-[180px]">
                      {idx + 1}. {item.name}
                    </span>
                    <span className="font-bold tabular-nums text-foreground">
                      {formatETB(item.revenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-foreground-muted">
                    <span>{item.quantity} orders</span>
                    <span className="flex items-center gap-1 text-accent font-semibold">
                      <Star className="w-3 h-3 fill-accent" />
                      {item.rating}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights Card: Light-first calm look, no heavy green panels */}
          <div className="rounded-[14px] bg-surface border border-primary/25 p-5 shadow-card relative overflow-hidden">
            <div className="flex items-center gap-2 text-primary-text text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>AI Operational Signals</span>
            </div>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Predictive models evaluate historical sales velocity against
              weather, Ethiopian holidays, and supply stock.
            </p>
            <div className="mt-3.5 p-3 rounded-xl bg-surface-muted border border-border text-xs text-foreground">
              <span className="font-bold text-accent block mb-1">
                Sample Forecast:
              </span>
              Pour-over bean consumption peaks +35% on Friday mornings.
              Suggested advance grinding order.
            </div>
            <p className="text-[10px] text-foreground-muted mt-2.5 italic">
              Note: AI recommendations are advisory and never modify
              authoritative ledgers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
