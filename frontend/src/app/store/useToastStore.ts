import { create } from "zustand";
import { ToastType } from "@shared/domain/enums";
import { getSystemSettings } from "@features/settings/systemSettings";

interface ToastState {
  isOpen: boolean;
  message: string;
  type: ToastType;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

// Timeout lives outside React state so rerenders never reset dismissal timing.
let toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  isOpen: false,
  message: "",
  type: ToastType.INFO,

  showToast: (message, type = ToastType.INFO) => {
    set({ isOpen: true, message, type });

    if (toastTimeoutId !== null) {
      clearTimeout(toastTimeoutId);
      toastTimeoutId = null;
    }

    const durationSec = getSystemSettings().toastDurationSec;
    if (durationSec > 0) {
      toastTimeoutId = setTimeout(() => {
        toastTimeoutId = null;
        set({ isOpen: false });
      }, durationSec * 1000);
    }
  },

  hideToast: () => {
    if (toastTimeoutId !== null) {
      clearTimeout(toastTimeoutId);
      toastTimeoutId = null;
    }
    set({ isOpen: false });
  },
}));
