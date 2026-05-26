"use client";
import { create } from "zustand";
import { User, getMe, login, register, logout, updateProfile } from "@/lib/auth";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  fetchUser: () => Promise<void>;
  loginUser: (email: string, password: string) => Promise<boolean>;
  registerUser: (full_name: string, email: string, password: string) => Promise<boolean>;
  updateUser: (updates: Partial<User>) => void;
  logoutUser: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  fetchUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await getMe();
      set({ user, isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },
  loginUser: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      await login(email, password);
      const user = await getMe();
      set({ user, isLoading: false });
      return true;
    } catch (err: any) {
      set({
        isLoading: false,
        error: err.response?.data?.detail || "Login failed",
      });
      return false;
    }
  },
  registerUser: async (full_name: string, email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      await register(full_name, email, password);
      const user = await getMe();
      set({ user, isLoading: false });
      return true;
    } catch (err: any) {
      set({
        isLoading: false,
        error: err.response?.data?.detail || "Registration failed",
      });
      return false;
    }
  },
  updateUser: (updates) => {
    set((state) => ({ user: state.user ? { ...state.user, ...updates } : null }));
  },
  logoutUser: () => {
    set({ user: null });
    logout();
  },
  clearError: () => set({ error: null }),
}));
