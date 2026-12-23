"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  FeedbackRatio,
  MonthlyReturnPoint,
  TopMismatchProduct,
  TopShadeItem,
} from "@/lib/analytics-utils";

// Warna grafik mengikuti design token (krem, arang, rose gold).
const CHART = {
  ink: "#1c1917",
  inkSoft: "#57534e",
  grid: "#ede2d4",
  accent: "#b76e79",
  blush: "#e8a2ad",
  sand: "#d9c7b8",
  cream: "#fbf7f2",
};

const TOOLTIP_STYLE = {
  backgroundColor: CHART.cream,
  border: "1px solid rgba(28, 25, 23, 0.12)",
  borderRadius: "14px",
  fontSize: 12,
  color: CHART.ink,
  boxShadow: "0 10px 30px -18px rgba(60, 40, 30, 0.22)",
};

const TOOLTIP_LABEL_STYLE = { color: CHART.ink, fontWeight: 600 };

function EmptyState({ message }: { message: string }) {
  return (
    <p className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-ivory/50 text-sm text-ink-soft">
      {message}
    </p>
  );
}

function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, (month ?? 1) - 1, 1);
  return date.toLocaleDateString("id-ID", {
    month: "short",
    year: "2-digit",
  });
}

export function TopShadesChart({ data }: { data: TopShadeItem[] }) {
  if (data.length === 0) {
    return <EmptyState message="Belum ada data rekomendasi" />;
  }

  const height = Math.max(240, data.length * 38 + 40);

  return (
    <div className="w-full overflow-hidden">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, bottom: 4, left: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART.grid}
            horizontal={false}
          />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 11, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={118}
            interval={0}
            tick={{ fontSize: 10, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={TOOLTIP_LABEL_STYLE} />
          <Bar
            dataKey="count"
            name="Jumlah rekomendasi"
            fill={CHART.ink}
            radius={[0, 6, 6, 0]}
            barSize={16}
            animationDuration={600}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FeedbackDonutChart({ data }: { data: FeedbackRatio }) {
  if (data.total === 0) {
    return <EmptyState message="Belum ada data feedback" />;
  }

  const chartData = [
    { name: "Cocok", value: data.match },
    { name: "Tidak cocok", value: data.mismatch },
  ].filter((item) => item.value > 0);

  return (
    <div className="w-full overflow-hidden">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
            stroke={CHART.cream}
            strokeWidth={2}
            animationDuration={600}
            animationEasing="ease-out"
          >
            <Cell fill={CHART.accent} />
            <Cell fill={CHART.sand} />
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={TOOLTIP_LABEL_STYLE} />
          <Legend
            verticalAlign="bottom"
            height={28}
            wrapperStyle={{ fontSize: 12, color: CHART.inkSoft }}
          />
        </PieChart>
      </ResponsiveContainer>
      <p className="text-center text-xs text-ink-soft">
        Cocok {data.matchPercent}% · Tidak cocok {data.mismatchPercent}%
      </p>
    </div>
  );
}

export function TopMismatchTable({ data }: { data: TopMismatchProduct[] }) {
  if (data.length === 0) {
    return <EmptyState message="Belum ada feedback tidak cocok" />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[280px] text-left text-xs">
        <thead>
          <tr className="border-b border-ink/10 text-ink-soft">
            <th className="py-2 pr-2 font-medium">Produk</th>
            <th className="py-2 text-right font-medium">Tidak cocok</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr
              key={item.productId}
              className="border-b border-ink/5 transition-colors duration-200 last:border-0 hover:bg-ivory/60"
            >
              <td className="py-2.5 pr-2">
                <span className="block font-medium text-ink">
                  {item.productName}
                </span>
                <span className="block text-[11px] text-ink-soft">
                  {item.brandName}
                </span>
              </td>
              <td className="py-2.5 text-right">
                <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent-deep">
                  {item.count}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReturnTrendChart({ data }: { data: MonthlyReturnPoint[] }) {
  const hasData = data.some((point) => point.count > 0);
  if (!hasData) {
    return <EmptyState message="Belum ada data retur" />;
  }

  return (
    <div className="w-full overflow-hidden">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART.grid}
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tick={{ fontSize: 10, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            width={28}
            tick={{ fontSize: 11, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            labelFormatter={(label) => formatMonth(String(label))}
          />
          <Line
            type="monotone"
            dataKey="count"
            name="Jumlah retur"
            stroke={CHART.accent}
            strokeWidth={2.5}
            dot={{ r: 3, fill: CHART.cream, stroke: CHART.accent, strokeWidth: 2 }}
            activeDot={{ r: 5, fill: CHART.accent, stroke: CHART.cream, strokeWidth: 2 }}
            animationDuration={600}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepthDistributionChart({
  data,
}: {
  data: { depth: number; count: number }[];
}) {
  const hasData = data.some((item) => item.count > 0);
  if (!hasData) {
    return <EmptyState message="Belum ada data profil kuis" />;
  }

  return (
    <div className="w-full overflow-hidden">
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART.grid}
            vertical={false}
          />
          <XAxis
            dataKey="depth"
            tickFormatter={(value) => `D${value}`}
            tick={{ fontSize: 10, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
          />
          <YAxis
            allowDecimals={false}
            width={28}
            tick={{ fontSize: 11, fill: CHART.inkSoft }}
            axisLine={{ stroke: CHART.grid }}
            tickLine={{ stroke: CHART.grid }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            cursor={{ fill: "rgba(183, 110, 121, 0.08)" }}
            labelFormatter={(label) => `Depth ${label}`}
          />
          <Bar
            dataKey="count"
            name="Jumlah profil"
            fill={CHART.blush}
            radius={[6, 6, 0, 0]}
            animationDuration={600}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
