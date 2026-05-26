"use client";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#7C3AED", "#4F46E5", "#F59E0B", "#EF4444", "#22C55E", "#3B82F6", "#EC4899", "#14B8A6"];

export function EmotionPieChart({ data }: { data: { name: string; value: number }[] }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No emotion data yet.</p>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" outerRadius={100} dataKey="value" nameKey="name" label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
