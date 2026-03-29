import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "shared";
import { authApi, usersApi } from "../api/index";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setTokens: (accessToken: string) => void;
  clearAuth: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      error: null,

      setUser: (user) => set({ user, error: null }),
      setTokens: (accessToken) => set({ accessToken }),
      clearAuth: () => set({ user: null, accessToken: null, error: null }),

      register: async (email, password, name) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.register(email, password, name);
          const { user, accessToken } = response.data.data;
          set({ user, accessToken, isLoading: false });
          localStorage.setItem("accessToken", accessToken);
          return true;
        } catch (error: any) {
          set({
            error:
              error.response?.data?.error?.message || "Registration failed",
            isLoading: false,
          });
          return false;
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login(email, password);
          const { user, accessToken } = response.data.data;
          set({ user, accessToken, isLoading: false });
          localStorage.setItem("accessToken", accessToken);
          return true;
        } catch (error: any) {
          set({
            error: error.response?.data?.error?.message || "Login failed",
            isLoading: false,
          });
          return false;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          get().clearAuth();
          localStorage.removeItem("accessToken");
        }
      },

      refresh: async () => {
        try {
          const response = await authApi.refresh();
          const accessToken = response.data.data.accessToken;
          set({ accessToken });
          localStorage.setItem("accessToken", accessToken);
          return true;
        } catch {
          get().clearAuth();
          localStorage.removeItem("accessToken");
          return false;
        }
      },

      initialize: async () => {
        const token = localStorage.getItem("accessToken");
        if (!token) {
          set({ accessToken: null });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await authApi.refresh();
          const accessToken = response.data.data.accessToken;
          set({ accessToken });
          localStorage.setItem("accessToken", accessToken);

          const { data } = await usersApi.getMe();
          set({ user: data, isLoading: false });
        } catch {
          get().clearAuth();
          localStorage.removeItem("accessToken");
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);
