"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function ThemeTrendChart({ data }: { data: { date: string; [key: string]: string | number }[] }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No trend data yet.</p>;

  const keys = Object.keys(data[0] || {}).filter((k) => k !== "date");
  const COLORS = ["#7C3AED", "#4F46E5", "#F59E0B", "#EF4444", "#22C55E", "#3B82F6"];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        {keys.map((key, i) => (
          <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
