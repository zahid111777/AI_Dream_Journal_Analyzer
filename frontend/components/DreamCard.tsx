"use client";
import { Card, CardContent } from "@/components/ui/card";
import { DreamTypeBadge } from "./DreamTypeBadge";
import { Badge } from "@/components/ui/badge";
import { truncateText, formatDate } from "@/lib/utils";
import Link from "next/link";

interface DreamCardProps {
  id: number;
  content: string;
  dream_date: string;
  dream_type: string;
  vividness: number;
  emotions: string[] | null;
  is_analyzed: boolean;
}

export function DreamCard({ id, content, dream_date, dream_type, vividness, emotions, is_analyzed }: DreamCardProps) {
  return (
    <Link href={`/dashboard/journal/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4" style={{ borderLeftColor: getDreamColor(dream_type) }}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{formatDate(dream_date)}</span>
            <div className="flex items-center gap-2">
              <DreamTypeBadge type={dream_type} />
              {is_analyzed && (
                <Badge variant="outline" className="text-xs text-green-600 border-green-300">
                  Analyzed
                </Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-foreground mb-2">{truncateText(content, 120)}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={`w-2 h-2 rounded-full ${i < vividness ? "bg-violet-500" : "bg-gray-200"}`} />
              ))}
            </div>
            {emotions?.slice(0, 3).map((e) => (
              <Badge key={e} variant="secondary" className="text-xs">
                {e}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function getDreamColor(type: string): string {
  const colors: Record<string, string> = {
    nightmare: "#EF4444",
    pleasant: "#22C55E",
    lucid: "#3B82F6",
    neutral: "#6B7280",
    strange: "#F59E0B",
  };
  return colors[type] || "#6B7280";
}
