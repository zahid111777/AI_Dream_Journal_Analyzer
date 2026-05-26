"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, TrendingUp, Repeat, Cloud, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface PatternAlertProps {
  id: number;
  pattern_type: string;
  title: string;
  description: string | null;
  occurrences: number;
  first_detected: string;
  related_dreams: number[] | null;
  onDismiss?: (id: number) => void;
}

const PATTERN_ICONS: Record<string, React.ReactNode> = {
  recurring_theme: <Repeat className="w-5 h-5 text-violet-500" />,
  recurring_symbol: <Cloud className="w-5 h-5 text-indigo-500" />,
  emotional_trend: <TrendingUp className="w-5 h-5 text-red-500" />,
  nightmare_cluster: <AlertTriangle className="w-5 h-5 text-red-500" />,
  frequency_change: <Moon className="w-5 h-5 text-amber-500" />,
};

export function PatternAlert({ id, pattern_type, title, description, occurrences, first_detected, related_dreams, onDismiss }: PatternAlertProps) {
  return (
    <Card className="border-l-4 border-l-violet-500">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{PATTERN_ICONS[pattern_type] || <Moon className="w-5 h-5" />}</div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{title}</h4>
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span>{occurrences} occurrences</span>
              <span>Since {new Date(first_detected).toLocaleDateString()}</span>
            </div>
            {related_dreams && related_dreams.length > 0 && (
              <div className="flex gap-1 mt-2">
                {related_dreams.slice(0, 3).map((dreamId) => (
                  <Link
                    key={dreamId}
                    href={`/dashboard/journal/${dreamId}`}
                    className="text-xs text-violet-600 hover:underline"
                  >
                    Dream #{dreamId}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {onDismiss && (
            <Button variant="ghost" size="sm" onClick={() => onDismiss(id)} className="text-xs">
              Dismiss
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
