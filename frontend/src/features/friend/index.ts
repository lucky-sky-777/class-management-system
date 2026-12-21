import { useState, useEffect, useCallback } from "react";
import { friendAPI } from "./api";
import type { FriendshipStatusType } from "./types";

export { FriendPage } from "./pages/FriendPage";
export { FriendshipButton } from "./components/FriendshipButton";
export { MutualFriendsModal } from "./components/MutualFriendsModal";

export { FriendshipStatus } from "./types";
export type {
  FriendshipStatusType,
  SocialUserDto,
  FriendSummaryDto,
  FriendSuggestionDto,
} from "./types";

export const useFriendBatchStatus = (userIds: number[]) => {
  const [statusMap, setStatusMap] = useState<
    Record<number, FriendshipStatusType>
  >({});

  const serializedIds = userIds.join(",");

  const refreshBatchStatus = useCallback(async () => {
    if (!serializedIds) {
      setStatusMap({});
      return;
    }
    const ids = serializedIds
      .split(",")
      .map((v) => Number(v))
      .filter((n) => !Number.isNaN(n) && n > 0);
    if (ids.length === 0) return;

    try {
      const res = await friendAPI.getBatchStatus(ids);
      if (res.data) {
        setStatusMap(res.data);
      }
    } catch (err) {
      console.error("Lỗi lấy trạng thái bạn bè hàng loạt:", err);
    }
  }, [serializedIds]);

  useEffect(() => {
    let active = true;
    const ids = serializedIds
      ? serializedIds
          .split(",")
          .map((v) => Number(v))
          .filter((n) => !Number.isNaN(n) && n > 0)
      : [];

    if (ids.length === 0) {
      return;
    }

    friendAPI
      .getBatchStatus(ids)
      .then((res) => {
        if (active && res.data) {
          setStatusMap(res.data);
        }
      })
      .catch((err) => {
        console.error("Lỗi lấy trạng thái bạn bè hàng loạt:", err);
      });

    return () => {
      active = false;
    };
  }, [serializedIds]);

  const updateStatusLocal = useCallback(
    (userId: number, status: FriendshipStatusType) => {
      setStatusMap((prev) => ({ ...prev, [userId]: status }));
    },
    [],
  );

  return {
    statusMap: serializedIds ? statusMap : {},
    updateStatusLocal,
    refreshBatchStatus,
  };
};
