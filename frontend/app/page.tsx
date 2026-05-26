"use client";
import Link from "next/link";
import { Moon, Sparkles, BarChart3, BookOpen, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/50 via-indigo-900/30 to-transparent" />
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center justify-center gap-3 mb-6">
              <Moon className="w-10 h-10 text-violet-400" />
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-violet-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                DreamLens
              </h1>
            </div>
            <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Log your dreams, discover hidden patterns, and understand what your subconscious is telling you — powered by AI.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/register" className="inline-flex items-center justify-center rounded-xl px-8 h-11 bg-violet-600 hover:bg-violet-700 text-white font-medium text-sm transition-colors">
                Get Started
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center rounded-xl px-8 h-11 border border-violet-400/30 text-violet-300 hover:bg-violet-950/50 font-medium text-sm transition-colors">
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 text-violet-300">
          Explore Your Dream World
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: BookOpen, title: "Dream Journal", desc: "Record dreams with rich metadata — emotions, tags, vividness, and dream types." },
            { icon: Sparkles, title: "AI Analysis", desc: "Get themes, symbols, and emotional insights powered by advanced LLMs." },
            { icon: BarChart3, title: "Visual Analytics", desc: "Charts, heatmaps, and trends that reveal patterns in your dream life." },
            { icon: MessageCircle, title: "Dream Chat", desc: "Have a conversational AI explore your dreams with you." },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * i }}
              className="bg-white/5 border border-white/10 rounded-xl p-6"
            >
              <f.icon className="w-8 h-8 text-violet-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-sm text-gray-500">
        <p>AI Dream Journal Analyzer — Your subconscious, decoded.</p>
      </footer>
    </div>
  );
}
