"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type EvaluationChartRow = {
  metric: string;
  Model: number;
  Acak: number;
  "Filter Depth": number;
};

export function EvaluationChart({ data }: { data: EvaluationChartRow[] }) {
  return (
    <div className="w-full overflow-hidden">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
          <XAxis dataKey="metric" tick={{ fontSize: 10 }} />
          <YAxis
            domain={[0, 1]}
            width={40}
            tick={{ fontSize: 10 }}
            tickFormatter={(value) => `${Math.round(Number(value) * 100)}%`}
          />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Model" fill="#171717" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Acak" fill="#a3a3a3" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Filter Depth" fill="#d4d4d4" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
