"use client";
import { useEffect, useState } from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmotionPieChart } from "@/components/EmotionPieChart";
import { ThemeTrendChart } from "@/components/ThemeTrendChart";
import { DreamTypeBarChart } from "@/components/DreamTypeBarChart";
import { VividnessChart } from "@/components/VividnessChart";
import { DayOfWeekChart } from "@/components/DayOfWeekChart";
import { FrequencyHeatmap } from "@/components/FrequencyHeatmap";
import { SymbolWordCloud } from "@/components/SymbolWordCloud";

export default function AnalyticsPage() {
  const analytics = useAnalytics();
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analytics.fetchEmotions(),
      analytics.fetchThemes(),
      analytics.fetchTypes(),
      analytics.fetchVividness(),
      analytics.fetchDayOfWeek(),
      analytics.fetchFrequency(),
      analytics.fetchSymbols(),
    ]).then(([emotions, themes, types, vividness, dayOfWeek, heatmap, symbols]) => {
      setData({ emotions, themes, types, vividness, dayOfWeek, heatmap, symbols });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Dream Analytics</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Emotion Distribution</CardTitle></CardHeader>
          <CardContent>
            <EmotionPieChart data={data.emotions || []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Dream Types</CardTitle></CardHeader>
          <CardContent>
            <DreamTypeBarChart data={data.types || []} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-lg">Theme Trends</CardTitle></CardHeader>
          <CardContent>
            <ThemeTrendChart data={data.themes || []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Vividness Over Time</CardTitle></CardHeader>
          <CardContent>
            <VividnessChart data={data.vividness || []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Dreams by Day of Week</CardTitle></CardHeader>
          <CardContent>
            <DayOfWeekChart data={data.dayOfWeek || []} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-lg">Dream Frequency</CardTitle></CardHeader>
          <CardContent>
            <FrequencyHeatmap data={data.heatmap || []} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-lg">Symbol Word Cloud</CardTitle></CardHeader>
          <CardContent>
            <SymbolWordCloud data={data.symbols || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
