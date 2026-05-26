"use client";
import { useState } from "react";
import { useDreams } from "@/hooks/useDreams";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { MoodSelector } from "./MoodSelector";
import { EmotionPicker } from "./EmotionPicker";
import { QUICK_TAGS } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Save, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function DreamCapture({ onSaved }: { onSaved?: () => void }) {
  const { createDream, analyzeDream } = useDreams();
  const [content, setContent] = useState("");
  const [dreamType, setDreamType] = useState("neutral");
  const [vividness, setVividness] = useState([3]);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(null);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const dream = await createDream({
        content,
        dream_type: dreamType,
        vividness: vividness[0],
        emotions,
        tags,
        dream_date: new Date().toISOString().split("T")[0],
      });
      setSavedId(dream.id);
      onSaved?.();
    } catch {
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!savedId) return;
    setAnalyzing(true);
    try {
      await analyzeDream(savedId);
    } catch {
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setContent("");
    setDreamType("neutral");
    setVividness([3]);
    setEmotions([]);
    setTags([]);
    setSavedId(null);
  };

  return (
    <Card className="border-violet-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          ✍️ Capture Your Dream
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <Label className="mb-2 block">What did you dream about?</Label>
          <Textarea
            placeholder="Describe your dream in as much detail as you can remember..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[140px] resize-none"
            disabled={!!savedId}
          />
          <p className="text-xs text-muted-foreground mt-1">{content.length} characters</p>
        </div>

        <div>
          <Label className="mb-2 block">Dream Type</Label>
          <MoodSelector value={dreamType} onChange={setDreamType} />
        </div>

        <div>
          <Label className="mb-2 block">Vividness ({vividness[0]}/5)</Label>
          <Slider
            value={vividness}
            onValueChange={(v) => setVividness(Array.isArray(v) ? v : [v])}
            min={1}
            max={5}
            step={1}
            className="w-full"
            disabled={!!savedId}
          />
        </div>

        <div>
          <Label className="mb-2 block">Emotions</Label>
          <EmotionPicker selected={emotions} onChange={setEmotions} />
        </div>

        <div>
          <Label className="mb-2 block">Quick Tags</Label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TAGS.map((tag) => (
              <Badge
                key={tag.value}
                variant={tags.includes(tag.value) ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => toggleTag(tag.value)}
              >
                {tag.label}
              </Badge>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!savedId ? (
            <motion.div key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Button onClick={handleSave} disabled={saving || !content.trim()} className="w-full bg-violet-600 hover:bg-violet-700">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Dream
              </Button>
            </motion.div>
          ) : (
            <motion.div key="actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <Button onClick={handleAnalyze} disabled={analyzing} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                {analyzing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                Analyze with AI
              </Button>
              <Button onClick={handleReset} variant="outline" className="flex-1">
                Log Another
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
