import { create } from "zustand";
import type { ClassItems } from "@features/home/types";
import { homeAPI } from "@features/home/api";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

interface UIState {
  isSidebarOpen: boolean;
  theme: "light" | "dark";
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: window.innerWidth >= 768,
  theme: (localStorage.getItem("theme") as "light" | "dark") || "light",

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  setSidebarOpen: (isOpen: boolean) => set({ isSidebarOpen: isOpen }),

  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", newTheme);
      document.documentElement.classList.toggle("dark", newTheme === "dark");
      document.documentElement.setAttribute("data-theme", newTheme);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute(
          "content",
          newTheme === "dark" ? "#0C0C0F" : "#F5F5F7",
        );
      }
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
    const key = `classes:${userId}`;
    if (get().fetchTracker === String(userId) || get().isLoading) return;

    try {
      set({ isLoading: true, error: null, fetchTracker: String(userId) });
      const data = await fetchQuery(key, () => homeAPI.getClasses(), {
        staleTime: 60_000,
      });
      set({ classes: data });
    } catch {
      set({ error: "Không thể tải danh sách lớp học", fetchTracker: null });
    } finally {
      set({ isLoading: false });
    }
  },

  forceRefresh: async (isAuthenticated, userId) => {
    if (!isAuthenticated || !userId) return;
    const key = `classes:${userId}`;
    invalidateQueries("classes");
    try {
      set({ isLoading: true, error: null });
      const data = await fetchQuery(key, () => homeAPI.getClasses(), {
        staleTime: 60_000,
        force: true,
      });
      set({ classes: data, fetchTracker: String(userId) });
    } catch {
      set({ error: "Không thể tải danh sách lớp học" });
    } finally {
      set({ isLoading: false });
    }
  },

  clearClasses: () => {
    invalidateQueries("classes");
    set({ classes: [], fetchTracker: null, error: null });
  },
}));
