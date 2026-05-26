"use client";
import { cn, EMOTIONS } from "@/lib/utils";

export function EmotionPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (emotions: string[]) => void;
}) {
  const toggle = (emotion: string) => {
    if (selected.includes(emotion)) {
      onChange(selected.filter((e) => e !== emotion));
    } else {
      onChange([...selected, emotion]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {EMOTIONS.map((emotion) => (
        <button
          key={emotion}
          type="button"
          onClick={() => toggle(emotion.toLowerCase())}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
            selected.includes(emotion.toLowerCase())
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white border-gray-200 text-gray-600 hover:border-indigo-300"
          )}
        >
          {emotion}
        </button>
      ))}
    </div>
  );
}
