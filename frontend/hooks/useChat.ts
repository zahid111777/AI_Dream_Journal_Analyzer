"use client";
import { useState, useCallback } from "react";
import api from "@/lib/api";

export interface ChatMessage {
  id: number;
  user_id: number;
  dream_id: number | null;
  role: string;
  content: string;
  created_at: string;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async (dreamId?: number) => {
    setLoading(true);
    try {
      const url = dreamId ? `/chat/history/${dreamId}` : "/chat/history";
      const { data } = await api.get(url);
      setMessages(data.messages);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(
    async (content: string, dreamId?: number): Promise<ChatMessage> => {
      setLoading(true);
      try {
        const { data } = await api.post<ChatMessage>("/chat/message", {
          content,
          dream_id: dreamId || null,
        });
        setMessages((prev) => [
          ...prev,
          { id: Date.now(), user_id: data.user_id, dream_id: dreamId || null, role: "user", content, created_at: new Date().toISOString() },
          data,
        ]);
        return data;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { messages, loading, fetchHistory, sendMessage };
}
