import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { User, AuthResponse, LoginRequest, RegisterRequest } from "@/types";
import apiClient, { setTokens, clearTokens } from "@/lib/apiClient";
import toast from "react-hot-toast";

// ===== Cookie helpers for middleware (server-side readable) =====
function setAuthCookies(role: string) {
  if (typeof document === "undefined") return;
  document.cookie = "edusphere_authenticated=true; path=/; max-age=86400";
  document.cookie = `edusphere_role=${role}; path=/; max-age=86400`;
}

function clearAuthCookies() {
  if (typeof document === "undefined") return;
  document.cookie = "edusphere_authenticated=; path=/; max-age=0";
  document.cookie = "edusphere_role=; path=/; max-age=0";
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

/**
 * Zustand Auth Store — persisted to localStorage.
 * Manages authentication state across the app.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // ===== Login =====
      login: async (data: LoginRequest) => {
        set({ isLoading: true });
        try {
          const response = await apiClient.post<{ data: AuthResponse }>(
            "/api/auth/login",
            data
          );
          const { accessToken, refreshToken, user } = response.data.data;

          setTokens(accessToken, refreshToken);
          setAuthCookies(user.role);
          set({ user, isAuthenticated: true, isLoading: false });
          toast.success(`Welcome back, ${user.fullName}! 👋`);
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // ===== Register =====
      register: async (data: RegisterRequest) => {
        set({ isLoading: true });
        try {
          await apiClient.post("/api/auth/register", data);
          set({ isLoading: false });
          toast.success("Registration successful! Please login.");
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // ===== Logout =====
      logout: async () => {
        try {
          await apiClient.post("/api/auth/logout");
        } catch {
          // Ignore API errors on logout
        } finally {
          clearTokens();
          clearAuthCookies();
          set({ user: null, isAuthenticated: false });
          toast.success("Logged out successfully");
        }
      },

      // ===== Fetch current user (on page load) =====
      fetchCurrentUser: async () => {
        if (!get().isAuthenticated) return;
        try {
          const response = await apiClient.get<{ data: User }>("/api/auth/me");
          set({ user: response.data.data });
        } catch {
          clearTokens();
          set({ user: null, isAuthenticated: false });
        }
      },

      // ===== Update user locally (after profile edit) =====
      updateUser: (partial: Partial<User>) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...partial } });
        }
      },
    }),
    {
      name: "edusphere-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
