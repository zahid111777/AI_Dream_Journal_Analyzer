"use client";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface MonthlyReportCardProps {
  id: number;
  month: number;
  year: number;
  dreams_count: number;
  dominant_emotion: string | null;
  top_themes: string[] | null;
}

const MONTH_NAMES = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function MonthlyReportCard({ id, month, year, dreams_count, dominant_emotion, top_themes }: MonthlyReportCardProps) {
  return (
    <Link href={`/dashboard/reports/${month}-${year}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-5">
          <h3 className="font-semibold text-lg">{MONTH_NAMES[month]} {year}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {dreams_count} dreams logged
          </p>
          {dominant_emotion && (
            <Badge variant="secondary" className="mt-2 text-xs">
              {dominant_emotion}
            </Badge>
          )}
          {top_themes && top_themes.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              Top theme: {top_themes[0]}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
