"use client";
import { Card, CardContent } from "@/components/ui/card";

export function SymbolCard({ symbol, meaning }: { symbol: string; meaning: string }) {
  return (
    <Card className="border-violet-200">
      <CardContent className="p-4">
        <p className="font-semibold text-sm text-violet-700">{symbol}</p>
        <p className="text-xs text-muted-foreground mt-1">{meaning}</p>
      </CardContent>
    </Card>
  );
}
