"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { MonthlyReportCard } from "@/components/MonthlyReportCard";
import { Button } from "@/components/ui/button";
import { Loader2, FileText } from "lucide-react";

interface Report {
  id: number;
  month: number;
  year: number;
  dreams_count: number;
  dominant_emotion: string | null;
  top_themes: string[] | null;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchReports = () => {
    setLoading(true);
    api.get("/reports/").then((r) => {
      setReports(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    const now = new Date();
    try {
      await api.post("/reports/generate", {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
      fetchReports();
    } catch {}
    setGenerating(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Monthly Reports</h1>
        <Button onClick={handleGenerate} disabled={generating} className="bg-violet-600 hover:bg-violet-700">
          {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
          Generate This Month
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No reports generated yet</p>
          <p className="text-sm mt-1">Generate a monthly report to see your dream summary.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((r) => (
            <MonthlyReportCard key={r.id} {...r} />
          ))}
        </div>
      )}
    </div>
  );
}
