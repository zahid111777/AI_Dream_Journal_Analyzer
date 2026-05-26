"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeTag } from "@/components/ThemeTag";
import { ArrowLeft } from "lucide-react";

const MONTH_NAMES = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface ReportDetail {
  id: number;
  month: number;
  year: number;
  dreams_count: number;
  dominant_emotion: string | null;
  top_themes: string[] | null;
  summary: string | null;
  insights: string | null;
  recommendations: string | null;
}

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const slug = params.month as string;
    if (!slug) return;
    const [m, y] = slug.split("-");
    api.get(`/reports/${y}/${m}`).then((r) => {
      setReport(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [params.month]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Report not found</p>
        <Button variant="link" onClick={() => router.push("/dashboard/reports")}>Back to Reports</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => router.push("/dashboard/reports")}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Reports
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {MONTH_NAMES[report.month]} {report.year} — Dream Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-violet-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-violet-700">{report.dreams_count}</p>
              <p className="text-xs text-muted-foreground">Dreams Logged</p>
            </div>
            <div className="bg-indigo-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-indigo-700 capitalize">{report.dominant_emotion || "N/A"}</p>
              <p className="text-xs text-muted-foreground">Dominant Emotion</p>
            </div>
          </div>

          {report.top_themes && report.top_themes.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Top Themes</h3>
              <div className="flex flex-wrap gap-2">
                {report.top_themes.map((t) => (
                  <ThemeTag key={t} theme={t} />
                ))}
              </div>
            </div>
          )}

          {report.summary && (
            <div>
              <h3 className="font-semibold mb-2">Summary</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.summary}</p>
            </div>
          )}

          {report.insights && (
            <div>
              <h3 className="font-semibold mb-2">Insights</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.insights}</p>
            </div>
          )}

          {report.recommendations && (
            <div>
              <h3 className="font-semibold mb-2">Recommendations</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.recommendations}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
