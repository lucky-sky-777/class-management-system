import { useState, useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import { queryKeys } from "@services/query/queryKeys";

export const useClassDocuments = (classId: string | number | undefined) => {
  const queryClient = useQueryClient();
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [recentFiles, setRecentFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentFolder, setCurrentFolder] = useState<FolderItem | null>(null);
  const [folderFiles, setFolderFiles] = useState<FileItem[]>([]);
  const [isFolderLoading, setIsFolderLoading] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const bookmarkedIdsRef = useRef<Set<string>>(new Set());
  const lastClassIdRef = useRef<string | number | undefined>(undefined);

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
    directoryId: currentFolder?.id,
    mapDto,
  });

  useEffect(() => {
    if (!classId || lastClassIdRef.current === classId) return;
    let cancelled = false;

    const loadRoot = async () => {
      setIsLoading(true);
      setCurrentFolder(null);
      setFolderFiles([]);
      setFolders([]);
      setRecentFiles([]);

      try {
        const [foldersRes, filesRes, fetchedBookmarks] = await Promise.all([
          classDocumentsAPI.getFolders(classId),
          classDocumentsAPI.getRecentFiles(classId, 12),
          fetchUserBookmarkedIds(),
        ]);

        if (cancelled) return;
        bookmarkedIdsRef.current = fetchedBookmarks;
        setBookmarkedIds(fetchedBookmarks);
        setFolders(foldersRes.data || []);

        const rawRecent = Array.isArray(filesRes?.data) ? filesRes.data : [];
        setRecentFiles(
          rawRecent.map((f) => mapDto(f, undefined, fetchedBookmarks)),
        );
        lastClassIdRef.current = classId;
      } catch (error) {
        if (!cancelled) {
          console.error("Lỗi khi tải dữ liệu trang gốc:", error);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    const timer = setTimeout(() => {
      void loadRoot();
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [classId, mapDto]);

  const handleOpenFolder = useCallback(
    async (folder: FolderItem) => {
      if (!classId || !folder?.id) return;
      resetSearch();

      setCurrentFolder(folder);
      setIsFolderLoading(true);

      try {
        const res = await classDocumentsAPI.getDocumentsByDirectory(
          classId,
          folder.id,
        );
        setFolderFiles((res.data || []).map((doc) => mapDto(doc, folder.id)));
      } catch (error) {
        console.error("Lỗi khi tải danh sách tài liệu trong thư mục:", error);
        setFolderFiles([]);
      } finally {
        setIsFolderLoading(false);
      }
    },
    [classId, mapDto, resetSearch],
  );

  const handleToggleFileLike = async (
    id: string | number,
    explicitNextState?: boolean,
  ) => {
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
        void queryClient.invalidateQueries({ queryKey: queryKeys.bookmarks.all });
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
  };

  const handleCreateFolder = async (folderName: string) => {
    if (!classId) return;
    const res = await classDocumentsAPI.createFolder(classId, {
      name: folderName,
    });
    const folderData = res.data;
    setFolders((prev) => [
      ...(prev || []),
      { id: folderData.id, name: folderData.name, itemCount: 0 },
    ]);
  };

  const handleRenameFolder = async (id: string | number, newName: string) => {
    if (!classId) return;
    await classDocumentsAPI.renameFolder(classId, id, newName);
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, name: newName } : f)),
    );
    if (currentFolder?.id === id) {
      setCurrentFolder((prev) => (prev ? { ...prev, name: newName } : null));
    }
  };

  const handleDeleteFolder = async (id: string | number) => {
    if (!classId) return;
    await classDocumentsAPI.deleteFolder(classId, id);
    setFolders((prev) => prev.filter((f) => f.id !== id));
    if (currentFolder?.id === id) {
      handleGoToRoot();
    }
  };

  const handleUploadDocument = async (
    folderId: string | number,
    files: File[],
  ) => {
    if (!classId || files.length === 0) return;
    setIsLoading(true);
    try {
      await classDocumentsAPI.uploadDocuments(classId, folderId, files);
      const res = await classDocumentsAPI.getDocumentsByDirectory(
        classId,
        folderId,
      );
      setFolderFiles((res.data || []).map((doc) => mapDto(doc, folderId)));
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenameFile = async (id: string | number, newName: string) => {
    await classDocumentsAPI.renameFile(id, newName);
    const updateFiles = (prevFiles: FileItem[]) =>
      prevFiles.map((file) =>
        file.id === id ? { ...file, name: newName } : file,
      );
    setRecentFiles(updateFiles);
    setFolderFiles(updateFiles);
    setSearchResults(updateFiles);
    void queryClient.invalidateQueries({
      queryKey: queryKeys.documents.detail(id),
    });
  };

  const handleDeleteFile = async (id: string | number): Promise<boolean> => {
    try {
      await classDocumentsAPI.deleteDocument(id);
      const filterFiles = (prev: FileItem[]) =>
        prev.filter((f) => String(f.id) !== String(id));
      setRecentFiles(filterFiles);
      setFolderFiles(filterFiles);
      setSearchResults(filterFiles);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookmarks.all });
      return true;
    } catch (error) {
      console.error("Lỗi khi xóa file:", error);
      return false;
    }
  };

  const handleGoToRoot = () => {
    resetSearch();
    setCurrentFolder(null);
    setFolderFiles([]);
  };

  return {
    folders,
    recentFiles,
    isLoading,
    currentFolder,
    folderFiles,
    isFolderLoading,
    bookmarkedIds,
    handleOpenFolder,
    handleGoToRoot,
    handleCreateFolder,
    handleSearch,
    handleRenameFolder,
    handleDeleteFolder,
    handleDeleteFile,
    handleRenameFile,
    handleUploadDocument,
    handleToggleFileLike,
    searchQuery,
    searchResults,
    isSearching,
    isSearchLoading,
    resetSearch,
  };
};
