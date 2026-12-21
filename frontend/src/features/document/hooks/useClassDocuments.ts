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

export const useClassDocuments = (classId: string | number | undefined) => {
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [recentFiles, setRecentFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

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

  const fetchRootData = useCallback(async () => {
    if (!classId) return;
    if (lastClassIdRef.current === classId) return;

    setIsLoading(true);
    setCurrentFolder(null);
    setFolderFiles([]);
    setFolders([]);
    setRecentFiles([]);

    try {
      const [foldersRes, filesRes, fetchedBookmarks] = await Promise.all([
        classDocumentsAPI.getFolders(classId),
        classDocumentsAPI.getRecentFiles(),
        fetchUserBookmarkedIds(),
      ]);

      bookmarkedIdsRef.current = fetchedBookmarks;
      setBookmarkedIds(fetchedBookmarks);
      setFolders(foldersRes.data || []);

      const rawRecent = Array.isArray(filesRes)
        ? filesRes
        : (filesRes as { data?: DocumentResponseDto[] })?.data || [];
      setRecentFiles(rawRecent.map((f) => mapDto(f, undefined, fetchedBookmarks)));

      lastClassIdRef.current = classId;
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu trang gốc:", error);
    } finally {
      setIsLoading(false);
    }
  }, [classId, mapDto]);

  useEffect(() => {
    fetchRootData();
  }, [fetchRootData]);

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
        const documents = (res.data || []).map((doc) => mapDto(doc, folder.id));
        setFolderFiles(documents);
      } catch (error) {
        console.error("Lỗi khi tải danh sách tài liệu trong thư mục:", error);
        setFolderFiles([]);
      } finally {
        setIsFolderLoading(false);
      }
    },
    [classId, resetSearch, mapDto],
  );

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

  const handleGoToRoot = useCallback(() => {
    resetSearch();
    setCurrentFolder(null);
    setFolderFiles([]);
  }, [resetSearch]);

  const handleCreateFolder = useCallback(
    async (folderName: string) => {
      if (!classId) return;
      const res = await classDocumentsAPI.createFolder(classId, {
        name: folderName,
      });
      const folderData = res.data;
      const newFolder: FolderItem = {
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
        setCurrentFolder((prev) =>
          prev && prev.id === id ? { ...prev, name: newName } : prev,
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
        setCurrentFolder((prev) => {
          if (prev?.id === id) {
            resetSearch();
            setFolderFiles([]);
            return null;
          }
          return prev;
        });
      } catch (error) {
        console.error("Lỗi khi xóa thư mục:", error);
      }
    },
    [classId, resetSearch],
  );

  const handleUploadDocument = useCallback(
    async (folderId: string | number, files: File[]) => {
      if (!classId || files.length === 0) return;

      try {
        setIsUploading(true);
        await classDocumentsAPI.uploadDocuments(classId, folderId, files);

        const res = await classDocumentsAPI.getDocumentsByDirectory(
          classId,
          folderId,
        );
        setFolderFiles((res.data || []).map((doc) => mapDto(doc, folderId)));
        setFolders((prev) =>
          prev.map((f) =>
            String(f.id) === String(folderId)
              ? { ...f, itemCount: (res.data || []).length }
              : f,
          ),
        );
      } catch (error) {
        console.error("Lỗi khi tải lên tài liệu:", error);
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [classId, mapDto],
  );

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
