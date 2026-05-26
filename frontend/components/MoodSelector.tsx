"use client";
import { cn } from "@/lib/utils";

const moods = [
  { label: "😢 Disturbing", value: "nightmare" },
  { label: "😐 Neutral", value: "neutral" },
  { label: "😊 Pleasant", value: "pleasant" },
  { label: "✨ Lucid", value: "lucid" },
  { label: "🤯 Strange", value: "strange" },
];

export function MoodSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {moods.map((m) => (
        <button
          key={m.value}
          type="button"
          onClick={() => onChange(m.value)}
          className={cn(
            "px-3 py-2 rounded-xl text-sm border transition-all",
            value === m.value
              ? "bg-violet-600 text-white border-violet-600 shadow-md"
              : "bg-white border-gray-200 hover:border-violet-300 hover:bg-violet-50"
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
