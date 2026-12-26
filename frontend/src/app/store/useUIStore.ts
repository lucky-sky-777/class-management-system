import { create } from "zustand";
import type { ClassItems } from "@features/home/types";
import { homeAPI } from "@features/home/api";
import {
  applyTheme,
  getResolvedTheme,
  type ThemeMode,
} from "@/hooks/useTheme";
import {
  STALE_TIMES,
  fetchWithCache,
  invalidateQueryCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export type { ThemeMode };

interface UIState {
  isSidebarOpen: boolean;
  theme: ThemeMode;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  theme: getResolvedTheme(),

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  setSidebarOpen: (isOpen: boolean) => set({ isSidebarOpen: isOpen }),

  setTheme: (theme: ThemeMode) => {
    applyTheme(theme);
    set({ theme });
  },

  toggleTheme: () =>
    set((state) => {
      const next: ThemeMode = state.theme === "light" ? "dark" : "light";
      applyTheme(next);
      return { theme: next };
    }),
}));

if (typeof window !== "undefined") {
  window.addEventListener("lg-theme-change", () => {
    const resolved = getResolvedTheme();
    if (useUIStore.getState().theme !== resolved) {
      useUIStore.setState({ theme: resolved });
    }
  });
}

interface ClassStoreState {
  classes: ClassItems[];
  isLoading: boolean;
  error: string | null;
  fetchTracker: string | null;
  fetchClasses: (
    userId: number | string,
    isAuthenticated: boolean,
  ) => Promise<void>;
  clearClasses: () => void;
  forceRefresh: (
    isAuthenticated: boolean,
    userId: number | string,
  ) => Promise<void>;
}

export const useClassStore = create<ClassStoreState>((set, get) => ({
  classes: [],
  isLoading: false,
  error: null,
  fetchTracker: null,

  fetchClasses: async (userId, isAuthenticated) => {
    if (!isAuthenticated || !userId) return;

    if (get().fetchTracker === String(userId) || get().isLoading) return;

    try {
      set({ isLoading: true, error: null, fetchTracker: String(userId) });
      const data = await fetchWithCache(
        queryKeys.classes(),
        (signal) => homeAPI.getClasses(signal),
        { staleTimeMs: STALE_TIMES.CLASSES },
      );
      set({ classes: data });
    } catch (err) {
      if (!isAbortError(err)) {
        set({ error: "Không thể tải danh sách nhóm học", fetchTracker: null });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  forceRefresh: async (isAuthenticated, userId) => {
    if (!isAuthenticated || !userId) return;
    try {
      set({ isLoading: true, error: null });
      invalidateQueryCache(queryKeys.classes());
      const data = await fetchWithCache(
        queryKeys.classes(),
        (signal) => homeAPI.getClasses(signal),
        { staleTimeMs: STALE_TIMES.CLASSES, forceRefresh: true },
      );
      set({ classes: data, fetchTracker: String(userId) });
    } catch (err) {
      if (!isAbortError(err)) {
        set({ error: "Không thể tải danh sách nhóm học" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  clearClasses: () => set({ classes: [], fetchTracker: null, error: null }),
}));
