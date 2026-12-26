import { useState, useEffect, useCallback, useRef } from "react";
import { classDocumentsAPI } from "@/features/document/api";
import type {
  FolderItem,
  FileItem,
  DocumentResponseDto,
} from "@/features/document/types";
import {
  fetchUserBookmarkedIds,
  mapDtoToFileItem,
} from "@/features/document/utils/documentMappers";
import { useDocumentSearchState } from "./useDocumentSearchState";
import { getSystemSettings } from "@features/settings/systemSettings";
import {
  invalidateQueryCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export const useClassDocuments = (classId: string, folderId?: string) => {
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [recentFiles, setRecentFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const currentFolder = folders.find((folder) => String(folder.id) === folderId) ?? null;
  const directoryId = currentFolder?.id;
  const [folderFiles, setFolderFiles] = useState<FileItem[]>([]);
  const [isFolderLoading, setIsFolderLoading] = useState(Boolean(folderId));

  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const bookmarkedIdsRef = useRef<Set<string>>(new Set());
  const activeDirectory = useRef(directoryId);
  const [previousFolderId, setPreviousFolderId] = useState(folderId);

  const mapDto = useCallback(
    (
      dto: DocumentResponseDto | FileItem,
      fallbackDirId?: string | number,
      overrideBookmarkedSet?: Set<string>,
    ): FileItem =>
      mapDtoToFileItem(
        dto,
        fallbackDirId,
        overrideBookmarkedSet ?? bookmarkedIdsRef.current,
      ),
    [],
  );

  const {
    searchQuery,
    searchResults,
    setSearchResults,
    isSearching,
    isSearchLoading,
    handleSearch,
    resetSearch,
  } = useDocumentSearchState({
    classId,
    directoryId,
    mapDto,
  });

  if (previousFolderId !== folderId) {
    setPreviousFolderId(folderId);
    resetSearch();
    setFolderFiles([]);
    setIsFolderLoading(Boolean(folderId));
  }

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    async function loadRoot() {
      try {
        const [foldersRes, filesRes, fetchedBookmarks] = await Promise.all([
          classDocumentsAPI.getFolders(classId, controller.signal),
          classDocumentsAPI.getRecentFiles(),
          fetchUserBookmarkedIds(),
        ]);
        if (cancelled || controller.signal.aborted) return;
        bookmarkedIdsRef.current = fetchedBookmarks;
        setBookmarkedIds(fetchedBookmarks);
        setFolders(foldersRes.data || []);

        const rawRecent = Array.isArray(filesRes)
          ? filesRes
          : (filesRes as { data?: DocumentResponseDto[] })?.data || [];
        setRecentFiles(rawRecent.map((f) => mapDto(f, undefined, fetchedBookmarks)));
      } catch (error) {
        if (!isAbortError(error)) {
          console.error("Lỗi khi tải dữ liệu trang gốc:", error);
        }
      } finally {
        if (!cancelled && !controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadRoot();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [classId, mapDto]);

  useEffect(() => {
    activeDirectory.current = directoryId;
    if (directoryId === undefined) return;
    let cancelled = false;
    const controller = new AbortController();
    classDocumentsAPI
      .getDocumentsByDirectory(classId, directoryId, controller.signal)
      .then(({ data }) => {
        if (!cancelled && !controller.signal.aborted) {
          setFolderFiles((data || []).map((doc) => mapDto(doc, directoryId)));
        }
      })
      .catch((error) => {
        if (!isAbortError(error)) {
          console.error("Lỗi khi tải danh sách tài liệu trong thư mục:", error);
        }
      })
      .finally(() => {
        if (!cancelled && !controller.signal.aborted) setIsFolderLoading(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [classId, directoryId, mapDto]);

  // Invalidate in-flight status responses when a retry joins other pending files.
  const pendingFileIds = folderFiles
    .filter(
      (file) =>
        file.status === "UPLOADING" ||
        (file.status === "UPLOADED" && file.embeddingStatus === "PENDING"),
    )
    .map((file) => `${file.id}:${file.status}:${file.embeddingStatus ?? ""}`)
    .join(",");
  useEffect(() => {
    if (!pendingFileIds || isUploading || directoryId === undefined) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController | null = null;
    const refreshStatus = async () => {
      try {
        if (getSystemSettings().pausePollingWhenHidden && document.hidden) return;
        controller?.abort();
        controller = new AbortController();
        const { data } = await classDocumentsAPI.getDocumentsByDirectory(
          classId,
          directoryId,
          controller.signal,
        );
        if (cancelled || controller.signal.aborted || !data) return;
        const states = new Map(
          data.map((doc) => [
            String(doc.id),
            { status: doc.status, embeddingStatus: doc.embedding_status },
          ]),
        );
        setFolderFiles((files) =>
          files
            .filter((file) => file.status !== "UPLOADING" || states.has(String(file.id)))
            .map((file) => {
              const next = states.get(String(file.id));
              if (!next) return file;
              if (
                file.status === "UPLOADING" ||
                (file.status === "UPLOADED" && file.embeddingStatus === "PENDING")
              ) {
                return {
                  ...file,
                  status: next.status ?? file.status,
                  embeddingStatus: next.embeddingStatus ?? file.embeddingStatus,
                };
              }
              return file;
            }),
        );
      } catch (error) {
        if (!isAbortError(error)) {
          console.warn("Không thể cập nhật trạng thái tài liệu", error);
        }
      } finally {
        if (!cancelled) {
          clearTimeout(timer);
          timer = setTimeout(refreshStatus, 10000);
        }
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        clearTimeout(timer);
        void refreshStatus();
      }
    };
    timer = setTimeout(refreshStatus, 5000);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      cancelled = true;
      controller?.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [classId, directoryId, pendingFileIds, isUploading]);

  const handleToggleFileLike = useCallback(
    async (id: string | number, explicitNextState?: boolean) => {
      const strId = String(id);
      const currentFile = [...folderFiles, ...recentFiles, ...searchResults].find(
        (f) => String(f.id) === strId,
      );
      const nextLiked =
        explicitNextState !== undefined
          ? explicitNextState
          : !(currentFile?.isLiked ?? bookmarkedIdsRef.current.has(strId));

      const nextSet = new Set(bookmarkedIdsRef.current);
      if (nextLiked) nextSet.add(strId);
      else nextSet.delete(strId);

      bookmarkedIdsRef.current = nextSet;
      setBookmarkedIds(nextSet);

      const applyLike = (list: FileItem[]) =>
        list.map((f) =>
          String(f.id) === strId ? { ...f, isLiked: nextLiked } : f,
        );
      setFolderFiles(applyLike);
      setRecentFiles(applyLike);
      setSearchResults(applyLike);

      if (explicitNextState === undefined) {
        try {
          await classDocumentsAPI.toggleBookmark(id);
          invalidateQueryCache(queryKeys.favorites());
        } catch (error) {
          const revertSet = new Set(bookmarkedIdsRef.current);
          if (!nextLiked) revertSet.add(strId);
          else revertSet.delete(strId);

          bookmarkedIdsRef.current = revertSet;
          setBookmarkedIds(revertSet);

          const revertLike = (list: FileItem[]) =>
            list.map((f) =>
              String(f.id) === strId ? { ...f, isLiked: !nextLiked } : f,
            );
          setFolderFiles(revertLike);
          setRecentFiles(revertLike);
          setSearchResults(revertLike);
          console.error("Lỗi yêu thích tài liệu:", error);
        }
      }
    },
    [folderFiles, recentFiles, searchResults, setSearchResults],
  );

  const handleCreateFolder = useCallback(
    async (folderName: string) => {
      if (!classId) return;
      const res = await classDocumentsAPI.createFolder(classId, {
        name: folderName,
      });
      const folderData = res.data;
      const newFolder: FolderItem = {
        creator_user_id: folderData.creator_user_id,
        id: folderData.id,
        name: folderData.name,
        itemCount: 0,
      };
      setFolders((prev) => [...(prev || []), newFolder]);
    },
    [classId],
  );

  const handleRenameFolder = useCallback(
    async (id: string | number, newName: string) => {
      if (!classId) return;
      try {
        await classDocumentsAPI.renameFolder(classId, id, newName);
        setFolders((prev) =>
          prev.map((f) => (f.id === id ? { ...f, name: newName } : f)),
        );
      } catch (error) {
        console.error("Lỗi khi sửa tên thư mục:", error);
      }
    },
    [classId],
  );

  const handleDeleteFolder = useCallback(
    async (id: string | number) => {
      if (!classId) return;
      try {
        await classDocumentsAPI.deleteFolder(classId, id);
        setFolders((prev) => prev.filter((f) => f.id !== id));
      } catch (error) {
        console.error("Lỗi khi xóa thư mục:", error);
      }
    },
    [classId],
  );

  const handleUploadDocument = useCallback(
    async (folderId: string | number, files: File[]) => {
      if (!classId || files.length === 0) return files;

      try {
        setIsUploading(true);
        const upload = await classDocumentsAPI.uploadDocuments(classId, folderId, files);
        const failed = files.filter((_, i) => !upload.data?.[i]?.accepted);
        // Refresh errors must not prompt the user to resend files already accepted.
        const res = await classDocumentsAPI.getDocumentsByDirectory(
          classId,
          folderId,
        ).catch(() => null);
        if (!res) return failed;
        if (String(activeDirectory.current) === String(folderId)) {
          setFolderFiles((res.data || []).map((doc) => mapDto(doc, folderId)));
        }
        setFolders((prev) =>
          prev.map((f) =>
            String(f.id) === String(folderId)
              ? { ...f, itemCount: (res.data || []).length }
              : f,
          ),
        );
        return failed;
      } finally {
        setIsUploading(false);
      }
    },
    [classId, mapDto],
  );

  const handleRetryDocument = async (id: string | number) => {
    await classDocumentsAPI.retryDocument(id);
    setFolderFiles((files) => files.map((file) =>
      file.id === id && file.status === "ERROR"
        ? { ...file, status: "UPLOADING", embeddingStatus: "PENDING" }
        : file,
    ));
  };

  const handleRenameFile = useCallback(
    async (id: string | number, newName: string) => {
      try {
        await classDocumentsAPI.renameFile(id, newName);

        const updateFiles = (prevFiles: FileItem[]) =>
          prevFiles.map((file) =>
            file.id === id ? { ...file, name: newName } : file,
          );

        setRecentFiles(updateFiles);
        setFolderFiles(updateFiles);
        setSearchResults(updateFiles);
      } catch (error) {
        console.error("Lỗi khi đổi tên file:", error);
      }
    },
    [setSearchResults],
  );

  const handleDeleteFile = useCallback(
    async (id: string | number): Promise<boolean> => {
      try {
        await classDocumentsAPI.deleteDocument(id);

        const filterFiles = (prev: FileItem[]) =>
          prev.filter((f) => String(f.id) !== String(id));
        setRecentFiles(filterFiles);
        setFolderFiles(filterFiles);
        setSearchResults(filterFiles);
        return true;
      } catch (error) {
        console.error("Lỗi khi xóa file:", error);
        return false;
      }
    },
    [setSearchResults],
  );

  return {
    folders,
    recentFiles,
    isLoading,
    isUploading,
    currentFolder,
    folderFiles,
    isFolderLoading,
    bookmarkedIds,
    handleCreateFolder,
    handleSearch,
    handleRenameFolder,
    handleDeleteFolder,
    handleDeleteFile,
    handleRenameFile,
    handleUploadDocument,
    handleRetryDocument,
    handleToggleFileLike,
    searchQuery,
    searchResults,
    isSearching,
    isSearchLoading,
    resetSearch,
  };
};
