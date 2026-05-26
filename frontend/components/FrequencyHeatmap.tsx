"use client";
import { cn } from "@/lib/utils";

interface FrequencyHeatmapProps {
  data: { date: string; count: number }[];
}

export function FrequencyHeatmap({ data }: FrequencyHeatmapProps) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No frequency data yet.</p>;

  const max = Math.max(...data.map((d) => d.count));

  const getColor = (count: number) => {
    if (count === 0) return "bg-gray-100";
    const ratio = count / (max || 1);
    if (ratio <= 0.25) return "bg-violet-200";
    if (ratio <= 0.5) return "bg-violet-300";
    if (ratio <= 0.75) return "bg-violet-500";
    return "bg-violet-700";
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1">
        {data.map((d) => (
          <div
            key={d.date}
            title={`${d.date}: ${d.count} dream(s)`}
            className={cn("w-4 h-4 rounded-sm", getColor(d.count))}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-gray-100" />
        <div className="w-3 h-3 rounded-sm bg-violet-200" />
        <div className="w-3 h-3 rounded-sm bg-violet-300" />
        <div className="w-3 h-3 rounded-sm bg-violet-500" />
        <div className="w-3 h-3 rounded-sm bg-violet-700" />
        <span>More</span>
      </div>
    </div>
  );
}
