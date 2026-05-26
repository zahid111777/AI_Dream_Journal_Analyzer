"use client";
import { useEffect, useState } from "react";
import { useDreams } from "@/hooks/useDreams";
import { DreamCard } from "@/components/DreamCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, List, Search } from "lucide-react";

export default function JournalPage() {
  const { dreams, fetchDreams, loading } = useDreams();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [view, setView] = useState<"list" | "calendar">("list");

  useEffect(() => {
    fetchDreams();
  }, []);

  const filtered = dreams.filter((d) => {
    const matchSearch = !search || d.content.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || d.dream_type === typeFilter;
    return matchSearch && matchType;
  });

  // Group by month for calendar-like view
  const grouped = filtered.reduce<Record<string, typeof filtered>>((acc, d) => {
    const month = new Date(d.dream_date).toLocaleDateString("en-US", { year: "numeric", month: "long" });
    if (!acc[month]) acc[month] = [];
    acc[month].push(d);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dream Journal</h1>
        <div className="flex gap-2">
          <Button
            variant={view === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setView("list")}
          >
            <List className="w-4 h-4" />
          </Button>
          <Button
            variant={view === "calendar" ? "default" : "outline"}
            size="icon"
            onClick={() => setView("calendar")}
          >
            <Calendar className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex gap-3 flex-col sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search dreams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Dream type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="nightmare">Nightmare</SelectItem>
            <SelectItem value="neutral">Neutral</SelectItem>
            <SelectItem value="pleasant">Pleasant</SelectItem>
            <SelectItem value="lucid">Lucid</SelectItem>
            <SelectItem value="strange">Strange</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No dreams found</p>
          <p className="text-sm mt-1">Start logging your dreams from the dashboard!</p>
        </div>
      ) : view === "list" ? (
        <div className="space-y-3">
          {filtered.map((d) => (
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
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([month, monthDreams]) => (
            <div key={month}>
              <h3 className="font-semibold text-lg mb-3 text-violet-700">{month}</h3>
              <div className="space-y-3">
                {monthDreams.map((d) => (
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
          ))}
        </div>
      )}
    </div>
  );
}
