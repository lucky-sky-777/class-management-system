import { useState, useEffect, useCallback, useRef } from "react";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useDocumentDetail = (
  fileId: string | number | null,
  initialFile?: FileItem | null,
) => {
  const [fileDetail, setFileDetail] = useState<FileItem | null>(
    initialFile ?? null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTogglingLike, setIsTogglingLike] = useState<boolean>(false);
  const initialFileRef = useRef(initialFile);
  useEffect(() => {
    initialFileRef.current = initialFile;
  }, [initialFile]);

  const [prevId, setPrevId] = useState(fileId);
  if (fileId !== prevId) {
    setPrevId(fileId);
    setFileDetail(initialFile ?? null);
    setIsLoading(Boolean(fileId));
  }

  useEffect(() => {
    if (!fileId) return;

    const controller = new AbortController();
    let isMounted = true;
    const key = `document:${fileId}`;

    const loadDetail = async () => {
      try {
        const fullData = await fetchQuery(
          key,
          () =>
            classDocumentsAPI.getFileDetail(
              fileId,
              initialFileRef.current,
              controller.signal,
            ),
          { staleTime: 30_000 },
        );
        if (isMounted) {
          setFileDetail((prev) => ({
            ...(prev || {}),
            ...fullData,
            name:
              fullData.name !== "Tài liệu"
                ? fullData.name
                : prev?.name || fullData.name,
            fileExtension:
              fullData.fileExtension !== "file"
                ? fullData.fileExtension
                : prev?.fileExtension || "file",
          }));
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Lỗi khi tải chi tiết tài liệu:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDetail();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [fileId]);

  const handleToggleLike = useCallback(
    async (targetId?: string | number) => {
      const activeId = targetId ?? fileDetail?.id ?? fileId;
      if (!activeId || isTogglingLike || !fileDetail) return;

      const prevIsLiked = fileDetail.isLiked ?? false;
      const prevLikes = fileDetail.likes ?? 0;
      const nextIsLiked = !prevIsLiked;

      setFileDetail((prev) =>
        prev
          ? {
              ...prev,
              isLiked: nextIsLiked,
              likes: nextIsLiked
                ? (prev.likes ?? 0) + 1
                : Math.max(0, (prev.likes ?? 1) - 1),
            }
          : null,
      );

      setIsTogglingLike(true);
      try {
        await classDocumentsAPI.toggleBookmark(activeId);
        invalidateQueries([`document:${activeId}`, "favorites"]);
      } catch (err) {
        console.error("Lỗi khi gọi API bookmark/like:", err);
        setFileDetail((prev) =>
          prev
            ? {
                ...prev,
                isLiked: prevIsLiked,
                likes: prevLikes,
              }
            : null,
        );
      } finally {
        setIsTogglingLike(false);
      }
    },
    [fileDetail, fileId, isTogglingLike],
  );

  return {
    fileDetail,
    setFileDetail,
    isLoading,
    isTogglingLike,
    handleToggleLike,
  };
};
