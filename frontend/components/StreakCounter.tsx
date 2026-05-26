"use client";
import { Moon, Flame } from "lucide-react";
import { motion } from "framer-motion";

export function StreakCounter({
  current,
  longest,
}: {
  current: number;
  longest: number;
}) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl px-5 py-3"
    >
      <Moon className="w-5 h-5" />
      <div>
        <p className="text-lg font-bold">🌙 {current}-night streak!</p>
        <p className="text-xs text-violet-200">
          Longest: {longest} nights
        </p>
      </div>
      {current >= 7 && <Flame className="w-5 h-5 text-amber-300" />}
    </motion.div>
  );
}
