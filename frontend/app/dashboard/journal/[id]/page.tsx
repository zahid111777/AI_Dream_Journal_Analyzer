"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDreams, Dream, DreamAnalysis } from "@/hooks/useDreams";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DreamTypeBadge } from "@/components/DreamTypeBadge";
import { AnalysisCard } from "@/components/AnalysisCard";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Sparkles, Trash2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function DreamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { fetchDream, getAnalysis, analyzeDream, deleteDream } = useDreams();
  const [dream, setDream] = useState<Dream | null>(null);
  const [analysis, setAnalysis] = useState<DreamAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const dreamId = Number(params.id);

  useEffect(() => {
    if (!dreamId) return;
    setLoading(true);
    fetchDream(dreamId).then((d) => {
      setDream(d);
      if (d.is_analyzed) {
        getAnalysis(dreamId).then(setAnalysis).catch(() => {});
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [dreamId]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const result = await analyzeDream(dreamId);
      setAnalysis(result);
      setDream((prev) => prev ? { ...prev, is_analyzed: true } : prev);
    } catch {}
    setAnalyzing(false);
  };

  const handleDelete = async () => {
    await deleteDream(dreamId);
    router.push("/dashboard/journal");
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!dream) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Dream not found</p>
        <Button variant="link" onClick={() => router.push("/dashboard/journal")}>
          Back to Journal
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => router.push("/dashboard/journal")} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Journal
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DreamTypeBadge type={dream.dream_type} />
              <span className="text-sm text-muted-foreground">{formatDate(dream.dream_date)}</span>
            </div>
            <div className="flex gap-2">
              {!dream.is_analyzed && (
                <Button onClick={handleAnalyze} disabled={analyzing} size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                  {analyzing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
                  Analyze
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(true)} className="text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{dream.content}</p>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">Vividness:</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className={`w-2.5 h-2.5 rounded-full ${i < dream.vividness ? "bg-violet-500" : "bg-gray-200"}`} />
                ))}
              </div>
            </div>
          </div>

          {dream.emotions && dream.emotions.length > 0 && (
            <div>
              <span className="text-sm text-muted-foreground mr-2">Emotions:</span>
              {dream.emotions.map((e) => (
                <Badge key={e} variant="secondary" className="mr-1 text-xs">{e}</Badge>
              ))}
            </div>
          )}

          {dream.tags && dream.tags.length > 0 && (
            <div>
              <span className="text-sm text-muted-foreground mr-2">Tags:</span>
              {dream.tags.map((t) => (
                <Badge key={t} variant="outline" className="mr-1 text-xs">{t}</Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {analysis && <AnalysisCard analysis={analysis} />}

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Dream</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to delete this dream? This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
