"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface Provider {
  name: string;
  configured: boolean;
  priority: number;
}

export function ProviderStatus() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/settings/llm-status").then((r) => {
      setProviders(r.data.providers || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader2 className="w-5 h-5 animate-spin" />;

  return (
    <div className="space-y-2">
      {providers.map((p) => (
        <div key={p.name} className="flex items-center justify-between p-3 border rounded-xl">
          <div className="flex items-center gap-2">
            {p.configured ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <XCircle className="w-4 h-4 text-gray-300" />
            )}
            <span className="text-sm font-medium capitalize">{p.name}</span>
          </div>
          <Badge variant={p.configured ? "default" : "secondary"} className="text-xs">
            Priority {p.priority}
          </Badge>
        </div>
      ))}
    </div>
  );
}

export function ProviderSettings() {
  const [keys, setKeys] = useState({
    groq_api_key: "",
    openrouter_api_key: "",
    gemini_api_key: "",
    openai_api_key: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(keys).filter(([_, v]) => v.trim() !== "")
      );
      await api.put("/settings/llm-keys", payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">LLM API Keys</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(keys).map(([key, value]) => (
          <div key={key}>
            <Label className="text-sm capitalize mb-1 block">
              {key.replace(/_/g, " ")}
            </Label>
            <Input
              type="password"
              placeholder="Enter API key..."
              value={value}
              onChange={(e) => setKeys({ ...keys, [key]: e.target.value })}
            />
          </div>
        ))}
        <Button onClick={handleSave} disabled={saving} className="bg-violet-600 hover:bg-violet-700">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {saved ? "Saved!" : "Save Keys"}
        </Button>
      </CardContent>
    </Card>
  );
}
