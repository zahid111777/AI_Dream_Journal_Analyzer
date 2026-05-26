"use client";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/hooks/useAuth";
import { useDreams } from "@/hooks/useDreams";
import { DreamCapture } from "@/components/DreamCapture";
import { StreakCounter } from "@/components/StreakCounter";
import { DreamCard } from "@/components/DreamCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getGreeting } from "@/lib/utils";
import { Moon, BookOpen, Sparkles, TrendingUp } from "lucide-react";
import api from "@/lib/api";

export default function DashboardHome() {
  const { user } = useAuthStore();
  const { dreams, fetchDreams } = useDreams();
  const [stats, setStats] = useState({ total: 0, analyzed: 0, streak: 0, longestStreak: 0 });

  useEffect(() => {
    fetchDreams();
    api.get("/analytics/summary").then((r) => {
      setStats(r.data);
    }).catch(() => {});
  }, []);

  const recentDreams = dreams.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {getGreeting()}, {user?.full_name || "Dreamer"} \uD83C\uDF19
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          What did you dream about last night?
        </p>
      </div>

      <StreakCounter current={stats.streak} longest={stats.longestStreak} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Moon, label: "Total Dreams", value: stats.total, color: "text-violet-600" },
          { icon: Sparkles, label: "Analyzed", value: stats.analyzed, color: "text-indigo-600" },
          { icon: TrendingUp, label: "This Month", value: dreams.filter(d => {
            const now = new Date();
            const dd = new Date(d.dream_date);
            return dd.getMonth() === now.getMonth() && dd.getFullYear() === now.getFullYear();
          }).length, color: "text-amber-600" },
          { icon: BookOpen, label: "Streak", value: `${stats.streak} days`, color: "text-green-600" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`w-8 h-8 ${s.color}`} />
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-lg font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DreamCapture onSaved={fetchDreams} />

      {recentDreams.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Recent Dreams</h2>
          <div className="space-y-3">
            {recentDreams.map((d) => (
              <DreamCard
                key={d.id}
                id={d.id}
                content={d.content}
                dream_date={d.dream_date}
                dream_type={d.dream_type}
                vividness={d.vividness}
                emotions={d.emotions}
                is_analyzed={d.is_analyzed}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
