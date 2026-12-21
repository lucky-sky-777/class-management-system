import { storage } from "@shared/storages";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { clearQueryCache } from "@services/query-cache";
import { toast } from "react-toastify";

let lastForbiddenToastAt = 0;

export function handler401() {
    storage.remove(AUTH_STORAGE_KEY.TOKEN);
    storage.remove(AUTH_STORAGE_KEY.REFRESH);
    clearQueryCache();
    useAuthStore.getState().logout();
}

export function handler403(message?: string | null) {
    const now = Date.now();
    if (now - lastForbiddenToastAt < 1500) return;
    lastForbiddenToastAt = now;
    toast.error(message || "Bạn không có quyền thực hiện thao tác này.");
}
