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

function EmptyState({ message }: { message: string }) {
  return (
    <p className="flex h-40 items-center justify-center rounded-lg border border-dashed border-neutral-200 text-sm text-neutral-500">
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
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey="label"
            width={118}
            interval={0}
            tick={{ fontSize: 10 }}
          />
          <Tooltip />
          <Bar dataKey="count" name="Jumlah rekomendasi" fill="#171717" radius={[0, 4, 4, 0]} barSize={16} />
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
          >
            <Cell fill="#171717" />
            <Cell fill="#a3a3a3" />
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <p className="text-center text-xs text-neutral-500">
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
          <tr className="border-b border-neutral-200 text-neutral-500">
            <th className="py-2 pr-2 font-medium">Produk</th>
            <th className="py-2 text-right font-medium">Tidak cocok</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.productId} className="border-b border-neutral-100">
              <td className="py-2 pr-2">
                <span className="block font-medium text-neutral-900">
                  {item.productName}
                </span>
                <span className="block text-[11px] text-neutral-500">
                  {item.brandName}
                </span>
              </td>
              <td className="py-2 text-right font-semibold text-neutral-900">
                {item.count}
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
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tick={{ fontSize: 10 }}
            interval="preserveStartEnd"
          />
          <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
          <Tooltip labelFormatter={(label) => formatMonth(String(label))} />
          <Line
            type="monotone"
            dataKey="count"
            name="Jumlah retur"
            stroke="#171717"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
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
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
          <XAxis
            dataKey="depth"
            tickFormatter={(value) => `D${value}`}
            tick={{ fontSize: 10 }}
          />
          <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
          <Tooltip labelFormatter={(label) => `Depth ${label}`} />
          <Bar dataKey="count" name="Jumlah profil" fill="#171717" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
