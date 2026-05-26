"use client";
import { useState, useCallback } from "react";
import api from "@/lib/api";

export function useAnalytics() {
  const [loading, setLoading] = useState(false);

  const fetchFrequency = useCallback(async (year?: number) => {
    const { data } = await api.get("/analytics/frequency", { params: { year } });
    return data;
  }, []);

  const fetchEmotions = useCallback(async () => {
    const { data } = await api.get("/analytics/emotions");
    return data;
  }, []);

  const fetchThemes = useCallback(async (period = "30d") => {
    const { data } = await api.get("/analytics/themes", { params: { period } });
    return data;
  }, []);

  const fetchSymbols = useCallback(async (period = "30d") => {
    const { data } = await api.get("/analytics/symbols", { params: { period } });
    return data;
  }, []);

  const fetchTypes = useCallback(async () => {
    const { data } = await api.get("/analytics/types");
    return data;
  }, []);

  const fetchVividness = useCallback(async (period = "30d") => {
    const { data } = await api.get("/analytics/vividness", { params: { period } });
    return data;
  }, []);

  const fetchToneTrend = useCallback(async (period = "30d") => {
    const { data } = await api.get("/analytics/tone-trend", { params: { period } });
    return data;
  }, []);

  const fetchDayOfWeek = useCallback(async () => {
    const { data } = await api.get("/analytics/day-of-week");
    return data;
  }, []);

  const fetchStreak = useCallback(async () => {
    const { data } = await api.get("/analytics/streak");
    return data;
  }, []);

  return {
    loading,
    fetchFrequency,
    fetchEmotions,
    fetchThemes,
    fetchSymbols,
    fetchTypes,
    fetchVividness,
    fetchToneTrend,
    fetchDayOfWeek,
    fetchStreak,
  };
}
