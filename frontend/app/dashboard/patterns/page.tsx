"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { PatternAlert } from "@/components/PatternAlert";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";

interface Pattern {
  id: number;
  pattern_type: string;
  title: string;
  description: string | null;
  occurrences: number;
  first_detected: string;
  related_dreams: number[] | null;
}

export default function PatternsPage() {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [detecting, setDetecting] = useState(false);

  const fetchPatterns = () => {
    setLoading(true);
    api.get("/patterns/").then((r) => {
      setPatterns(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchPatterns();
  }, []);

  const handleDetect = async () => {
    setDetecting(true);
    try {
      await api.post("/patterns/detect");
      fetchPatterns();
    } catch {}
    setDetecting(false);
  };

  const handleDismiss = async (id: number) => {
    try {
      await api.delete(`/patterns/${id}`);
      setPatterns((prev) => prev.filter((p) => p.id !== id));
    } catch {}
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dream Patterns</h1>
        <Button onClick={handleDetect} disabled={detecting} className="bg-violet-600 hover:bg-violet-700">
          {detecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Detect Patterns
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
        </div>
      ) : patterns.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No patterns detected yet</p>
          <p className="text-sm mt-1">Log more dreams and click &quot;Detect Patterns&quot; to find recurring themes.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {patterns.map((p) => (
            <PatternAlert key={p.id} {...p} onDismiss={handleDismiss} />
          ))}
        </div>
      )}
    </div>
  );
}
