"use client";
import { useState, useCallback } from "react";
import api from "@/lib/api";

export interface Dream {
  id: number;
  user_id: number;
  content: string;
  dream_date: string;
  dream_type: string;
  vividness: number;
  emotions: string[] | null;
  tags: string[] | null;
  sleep_duration_hours: number | null;
  is_analyzed: boolean;
  created_at: string;
  analysis: {
    emotional_tone: string | null;
    tone_score: number | null;
    themes: string[] | null;
  } | null;
}

export interface DreamAnalysis {
  id: number;
  dream_id: number;
  themes: string[] | null;
  symbols: { symbol: string; meaning: string }[] | null;
  emotional_tone: string | null;
  tone_score: number | null;
  possible_connection: string | null;
  recurring_elements: string[] | null;
  created_at: string;
}

export interface DreamListResponse {
  dreams: Dream[];
  total: number;
  page: number;
  per_page: number;
}

export function useDreams() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchDreams = useCallback(
    async (params?: {
      page?: number;
      per_page?: number;
      dream_type?: string;
      search?: string;
    }) => {
      setLoading(true);
      try {
        const { data } = await api.get<DreamListResponse>("/dreams", { params });
        setDreams(data.dreams);
        setTotal(data.total);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchDream = useCallback(async (id: number): Promise<Dream> => {
    const { data } = await api.get<Dream>(`/dreams/${id}`);
    return data;
  }, []);

  const fetchTodayDream = useCallback(async (): Promise<Dream | null> => {
    const { data } = await api.get<Dream | null>("/dreams/today");
    return data;
  }, []);

  const createDream = useCallback(
    async (dream: {
      content: string;
      dream_date: string;
      dream_type: string;
      vividness: number;
      emotions?: string[];
      tags?: string[];
      sleep_duration_hours?: number;
    }): Promise<Dream> => {
      const { data } = await api.post<Dream>("/dreams", dream);
      return data;
    },
    []
  );

  const updateDream = useCallback(
    async (
      id: number,
      updates: {
        content?: string;
        dream_type?: string;
        vividness?: number;
        emotions?: string[];
        tags?: string[];
        sleep_duration_hours?: number;
      }
    ): Promise<Dream> => {
      const { data } = await api.put<Dream>(`/dreams/${id}`, updates);
      return data;
    },
    []
  );

  const deleteDream = useCallback(async (id: number) => {
    await api.delete(`/dreams/${id}`);
  }, []);

  const analyzeDream = useCallback(async (id: number) => {
    const { data } = await api.post(`/dreams/${id}/analyze`);
    return data;
  }, []);

  const getAnalysis = useCallback(async (id: number): Promise<DreamAnalysis> => {
    const { data } = await api.get<DreamAnalysis>(`/dreams/${id}/analysis`);
    return data;
  }, []);

  return {
    dreams,
    total,
    loading,
    fetchDreams,
    fetchDream,
    fetchTodayDream,
    createDream,
    updateDream,
    deleteDream,
    analyzeDream,
    getAnalysis,
  };
}
