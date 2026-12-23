import { useEffect, useState } from "react";
import { useAuth } from "@features/auth";
import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";

interface ClassAccess {
  user_id?: number | null;
  manage_document: boolean;
  manage_directory: boolean;
  manage_member: boolean;
  class_admin: boolean;
  led_group_ids: number[];
}

export function useClassAccess(classId?: string) {
  const { user } = useAuth();
  const userId = user?.id;
  const [snapshot, setSnapshot] = useState<{ classId: string; data: ClassAccess }>();

  useEffect(() => {
    if (!classId || userId == null) return;
    let version = 0;
    const refresh = async () => {
      const current = ++version;
      try {
        const { data } = await apiClient.get<ResponseDTO<ClassAccess>>(
          `/classes/${classId}/members/me/access`,
        );
        if (current === version) setSnapshot({ classId, data });
      } catch {
        if (current === version) setSnapshot(undefined);
      }
    };
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      version++;
      window.removeEventListener("focus", refresh);
    };
  }, [classId, userId]);

  if (!snapshot || snapshot.classId !== classId || userId == null) return;
  return String(snapshot.data?.user_id) === String(userId) ? snapshot.data : undefined;
}
