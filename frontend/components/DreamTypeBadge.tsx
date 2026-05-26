"use client";
import { cn, DREAM_TYPE_LABELS, DREAM_TYPE_COLORS } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function DreamTypeBadge({ type }: { type: string }) {
  const color = DREAM_TYPE_COLORS[type] || "#6B7280";
  return (
    <Badge
      variant="outline"
      className="text-xs font-medium border"
      style={{ borderColor: color, color: color }}
    >
      {DREAM_TYPE_LABELS[type] || type}
    </Badge>
  );
}
