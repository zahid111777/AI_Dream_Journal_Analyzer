import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export const DREAM_TYPE_COLORS: Record<string, string> = {
  nightmare: "#EF4444",
  pleasant: "#22C55E",
  lucid: "#3B82F6",
  neutral: "#6B7280",
  strange: "#F59E0B",
};

export const DREAM_TYPE_LABELS: Record<string, string> = {
  nightmare: "Nightmare",
  pleasant: "Pleasant",
  lucid: "Lucid",
  neutral: "Neutral",
  strange: "Strange",
};

export const EMOTIONS = [
  "Fear", "Joy", "Confusion", "Sadness",
  "Excitement", "Anger", "Peace", "Anxiety",
];

export const QUICK_TAGS = [
  { label: "🔄 Recurring", value: "recurring" },
  { label: "🦋 Flying", value: "flying" },
  { label: "🌊 Water", value: "water" },
  { label: "🏃 Chase", value: "chase" },
];

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
