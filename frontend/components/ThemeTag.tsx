"use client";
import { Badge } from "@/components/ui/badge";

export function ThemeTag({ theme }: { theme: string }) {
  return (
    <Badge variant="secondary" className="rounded-full text-xs bg-violet-100 text-violet-700 hover:bg-violet-200">
      {theme}
    </Badge>
  );
}
