import { create } from "zustand";
import type { ClassItems } from "@features/home/types";
import { homeAPI } from "@features/home/api";

export type ThemeMode = "light" | "dark";

function applyThemeToDOM(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#000000" : "#F5F5F7"); // lg-audit-ignore: meta theme-color requires hex
  }
  try {
    localStorage.setItem("lg-theme", theme);
    localStorage.setItem("theme", theme);
  } catch {
    // ignore storage errors
  }
}

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem("lg-theme") || localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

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
  theme: getInitialTheme(),

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  setSidebarOpen: (isOpen: boolean) => set({ isSidebarOpen: isOpen }),

  setTheme: (theme: ThemeMode) => {
    applyThemeToDOM(theme);
    set({ theme });
  },

  toggleTheme: () =>
    set((state) => {
      const newTheme: ThemeMode = state.theme === "light" ? "dark" : "light";
      applyThemeToDOM(newTheme);
      return { theme: newTheme };
    }),
}));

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
      const data = await homeAPI.getClasses();
      set({ classes: data });
    } catch {
      set({ error: "Không thể tải danh sách lớp học", fetchTracker: null });
    } finally {
      set({ isLoading: false });
    }
  },

  forceRefresh: async (isAuthenticated, userId) => {
    if (!isAuthenticated || !userId) return;
    try {
      set({ isLoading: true, error: null });
      const data = await homeAPI.getClasses();
      set({ classes: data });
    } catch {
      set({ error: "Không thể tải danh sách lớp học" });
    } finally {
      set({ isLoading: false });
    }
  },

  clearClasses: () => set({ classes: [], fetchTracker: null, error: null }),
}));
