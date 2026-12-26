import { storage } from "@shared/storages";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { useToastStore } from "@app/store/useToastStore";
import { ToastType } from "@shared/domain/enums";
import { clearQueryCache } from "@/lib/queryCache";

export function handler401() {
    storage.remove(AUTH_STORAGE_KEY.TOKEN);
    storage.remove(AUTH_STORAGE_KEY.REFRESH);
    clearQueryCache();
    useAuthStore.getState().logout();
}

export function handler403(message?: string | null) {
    useToastStore.getState().showToast(message || "Bạn không có quyền thực hiện thao tác này.", ToastType.ERROR);
}
