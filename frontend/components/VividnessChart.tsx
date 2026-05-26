"use client";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function VividnessChart({ data }: { data: { date: string; vividness: number }[] }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No vividness data yet.</p>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis domain={[1, 5]} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Area type="monotone" dataKey="vividness" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.2} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
