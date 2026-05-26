"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeTag } from "./ThemeTag";
import { SymbolCard } from "./SymbolCard";
import { Badge } from "@/components/ui/badge";
import { DreamAnalysis } from "@/hooks/useDreams";

export function AnalysisCard({ analysis }: { analysis: DreamAnalysis }) {
  const toneColor = (analysis.tone_score ?? 0) >= 0 ? "#22C55E" : "#EF4444";
  const tonePercent = ((analysis.tone_score ?? 0) + 1) / 2 * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          🔮 Dream Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {analysis.themes && analysis.themes.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Themes</h4>
            <div className="flex flex-wrap gap-1.5">
              {analysis.themes.map((t) => (
                <ThemeTag key={t} theme={t} />
              ))}
            </div>
          </div>
        )}

        {analysis.symbols && analysis.symbols.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Symbols</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {analysis.symbols.map((s) => (
                <SymbolCard key={s.symbol} symbol={s.symbol} meaning={s.meaning} />
              ))}
            </div>
          </div>
        )}

        {analysis.emotional_tone && (
          <div>
            <h4 className="text-sm font-medium mb-2">Emotional Tone</h4>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="capitalize">
                {analysis.emotional_tone}
              </Badge>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${tonePercent}%`, backgroundColor: toneColor }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {(analysis.tone_score ?? 0).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {analysis.possible_connection && (
          <div>
            <h4 className="text-sm font-medium mb-2">Possible Connection</h4>
            <p className="text-sm text-muted-foreground italic">
              {analysis.possible_connection}
            </p>
          </div>
        )}

        {analysis.recurring_elements && analysis.recurring_elements.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Recurring Elements</h4>
            <div className="flex flex-wrap gap-1.5">
              {analysis.recurring_elements.map((el) => (
                <Badge key={el} variant="outline" className="text-xs text-amber-600 border-amber-300">
                  {el}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground italic border-t pt-3 mt-3">
          This is a reflective analysis, not clinical interpretation.
        </p>
      </CardContent>
    </Card>
  );
}
