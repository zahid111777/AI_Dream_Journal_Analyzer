"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { DREAM_TYPE_COLORS, DREAM_TYPE_LABELS } from "@/lib/utils";

export function DreamTypeBarChart({ data }: { data: { dream_type: string; count: number }[] }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No dream type data yet.</p>;

  const chartData = data.map((d) => ({
    name: DREAM_TYPE_LABELS[d.dream_type] || d.dream_type,
    count: d.count,
    color: DREAM_TYPE_COLORS[d.dream_type] || "#6B7280",
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
