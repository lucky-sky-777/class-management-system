import { storage } from "@shared/storages";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { useToastStore } from "@app/store/useToastStore";
import { ToastType } from "@shared/domain/enums";
import { queryClient } from "@services/query/queryClient";

let lastForbiddenAt = 0;

export function handler401() {
  storage.remove(AUTH_STORAGE_KEY.TOKEN);
  storage.remove(AUTH_STORAGE_KEY.REFRESH);
  queryClient.clear();
  useAuthStore.getState().logout();
}

export function handler403(message?: string | null) {
  const now = Date.now();
  if (now - lastForbiddenAt < 1500) return;
  lastForbiddenAt = now;
  useToastStore
    .getState()
    .showToast(
      message || "Bạn không có quyền thực hiện thao tác này.",
      ToastType.ERROR,
    );
}
