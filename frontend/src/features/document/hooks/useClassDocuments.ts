import { useState, useEffect, useCallback, useRef } from "react";
import { classDocumentsAPI } from "@/features/document/api";
import type {
  FolderItem,
  FileItem,
  DocumentResponseDto,
} from "@/features/document/types";
import { mapDtoToFileItem } from "@/features/document/utils/documentMappers";
import { useDocumentSearchState } from "./useDocumentSearchState";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useClassDocuments = (classId: string | number | undefined) => {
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

  const fetchRootData = useCallback(async () => {
    if (!classId) return;
    if (lastClassIdRef.current === classId) return;

    setIsLoading(true);
    setCurrentFolder(null);
    setFolderFiles([]);
    setFolders([]);
    setRecentFiles([]);

    try {
      const foldersRes = await fetchQuery(
        `directories:${classId}`,
        () => classDocumentsAPI.getFolders(classId),
        { staleTime: 30_000 },
      );

      setFolders(foldersRes.data || []);
      lastClassIdRef.current = classId;
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu trang gốc:", error);
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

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
        const res = await fetchQuery(
          `directory-docs:${classId}:${folder.id}`,
          () => classDocumentsAPI.getDocumentsByDirectory(classId, folder.id),
          { staleTime: 20_000 },
        );
        const documents = (res.data || []).map((doc) => mapDto(doc, folder.id));
        const nextBookmarked = new Set(
          documents.filter((d) => d.isLiked).map((d) => String(d.id)),
        );
        bookmarkedIdsRef.current = nextBookmarked;
        setBookmarkedIds(nextBookmarked);
        setFolderFiles(documents);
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
        invalidateQueries([
          `document:${id}`,
          "favorites",
          `directory-docs:${classId}`,
        ]);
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
    try {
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
      invalidateQueries(`directories:${classId}`);
    } catch (error) {
      console.error("Lỗi khi tạo thư mục:", error);
    }
  };

  const handleRenameFolder = async (id: string | number, newName: string) => {
    if (!classId) return;
    try {
      await classDocumentsAPI.renameFolder(classId, id, newName);
      setFolders((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: newName } : f)),
      );
      if (currentFolder?.id === id) {
        setCurrentFolder((prev) => (prev ? { ...prev, name: newName } : null));
      }
      invalidateQueries(`directories:${classId}`);
    } catch (error) {
      console.error("Lỗi khi sửa tên thư mục:", error);
    }
  };

  const handleDeleteFolder = async (id: string | number) => {
    if (!classId) return;
    try {
      await classDocumentsAPI.deleteFolder(classId, id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
      if (currentFolder?.id === id) {
        handleGoToRoot();
      }
      invalidateQueries([
        `directories:${classId}`,
        `directory-docs:${classId}:${id}`,
      ]);
    } catch (error) {
      console.error("Lỗi khi xóa thư mục:", error);
    }
  };

  const handleUploadDocument = async (
    folderId: string | number,
    files: File[],
  ) => {
    if (!classId || files.length === 0) return;

    try {
      setIsLoading(true);
      await classDocumentsAPI.uploadDocuments(classId, folderId, files);
      invalidateQueries(`directory-docs:${classId}:${folderId}`);

      const res = await classDocumentsAPI.getDocumentsByDirectory(
        classId,
        folderId,
      );
      setFolderFiles((res.data || []).map((doc) => mapDto(doc, folderId)));
    } catch (error) {
      console.error("Lỗi khi tải lên tài liệu:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenameFile = async (id: string | number, newName: string) => {
    try {
      await classDocumentsAPI.renameFile(id, newName);

      const updateFiles = (prevFiles: FileItem[]) =>
        prevFiles.map((file) =>
          file.id === id ? { ...file, name: newName } : file,
        );

      setRecentFiles(updateFiles);
      setFolderFiles(updateFiles);
      setSearchResults(updateFiles);
      invalidateQueries([`document:${id}`, `directory-docs:${classId}`, "favorites"]);
    } catch (error) {
      console.error("Lỗi khi đổi tên file:", error);
    }
  };

  const handleDeleteFile = async (id: string | number): Promise<boolean> => {
    try {
      await classDocumentsAPI.deleteDocument(id);

      const filterFiles = (prev: FileItem[]) =>
        prev.filter((f) => String(f.id) !== String(id));
      setRecentFiles(filterFiles);
      setFolderFiles(filterFiles);
      setSearchResults(filterFiles);
      invalidateQueries([`document:${id}`, `directory-docs:${classId}`, "favorites"]);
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
