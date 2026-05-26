import api from "./api";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  reminder_time: string | null;
  streak_count: number;
  longest_streak: number;
  preferred_provider: string;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export async function register(
  full_name: string,
  email: string,
  password: string
): Promise<TokenResponse> {
  const { data } = await api.post("/auth/register", {
    full_name,
    email,
    password,
  });
  localStorage.setItem("access_token", data.access_token);
  localStorage.setItem("refresh_token", data.refresh_token);
  return data;
}

export async function login(
  email: string,
  password: string
): Promise<TokenResponse> {
  const { data } = await api.post("/auth/login", { email, password });
  localStorage.setItem("access_token", data.access_token);
  localStorage.setItem("refresh_token", data.refresh_token);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get("/auth/me");
  return data;
}

export async function updateProfile(updates: {
  full_name?: string;
  reminder_time?: string;
  preferred_provider?: string;
}): Promise<User> {
  const { data } = await api.put("/auth/me", updates);
  return data;
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  window.location.href = "/login";
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
}
