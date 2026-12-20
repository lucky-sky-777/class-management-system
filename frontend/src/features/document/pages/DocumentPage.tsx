import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { EmptyState, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { useClassDocuments } from "@features/document/hooks/useClassDocuments";
import { DocumentToolbar } from "@features/document/components/DocumentToolbar";
import { FolderCard } from "@features/document/components/FolderCard";
import { FilePreviewCard } from "@features/document/components/FilePreviewCard";
import { DocumentPreview } from "@features/document/components/DocumentPreview";
import { DocumentSidebar } from "@features/document/components/DocumentSidebar";
import type { FileItem } from "@features/document/types";
import { DocumentViewerModal } from "@features/document/components/DocumentViewerModal";
import { classDocumentsAPI } from "@features/document/api";
import { useDocumentDetail } from "@features/document/hooks/useDocumentDetail";
import { DocumentAIChatSidebar } from "../components/DocumentAIChatSidebar";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { cn } from "@/lib/cn";

export const DocumentPage = () => {
  const { classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");
  const showToast = useToastStore((state) => state.showToast);

  const [isClassAIOpen, setIsClassAIOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const {
    folders,
    recentFiles,
    isLoading: isPageLoading,
    currentFolder,
    folderFiles,
    isFolderLoading,
    searchQuery,
    searchResults,
    isSearching,
    isSearchLoading,
    handleOpenFolder,
    handleGoToRoot,
    handleSearch,
    handleCreateFolder,
    handleRenameFolder,
    handleDeleteFolder,
    handleRenameFile,
    handleDeleteFile,
    handleUploadDocument,
    handleToggleFileLike,
  } = useClassDocuments(classId);

  const displayedFiles = isSearching
    ? searchResults
    : currentFolder
      ? folderFiles
      : recentFiles;

  useEffect(() => {
    if (!fileIdFromUrl) {
      setSelectedFile(null);
      return;
    }

    const allFiles = [
      ...(recentFiles || []),
      ...(folderFiles || []),
      ...(searchResults || []),
    ];
    const foundFile = allFiles.find((f) => String(f.id) === String(fileIdFromUrl));

    if (foundFile) {
      setSelectedFile((prev) =>
        prev && String(prev.id) === String(foundFile.id) ? prev : foundFile,
      );
      if (!currentFolder && foundFile.directoryId) {
        const parentFolder = folders.find(
          (folder) => String(folder.id) === String(foundFile.directoryId),
        );
        if (parentFolder) {
          handleOpenFolder(parentFolder);
        }
      }
    } else {
      setSelectedFile((prev) => {
        if (prev && String(prev.id) === String(fileIdFromUrl)) return prev;
        return {
          id: fileIdFromUrl,
          name: "Đang tải thông tin tài liệu...",
          size: "",
          uploader: "",
          fileExtension: "pdf",
        };
      });
    }
  }, [fileIdFromUrl, recentFiles, folderFiles, searchResults]);

  const { fileDetail, handleToggleLike, isTogglingLike } = useDocumentDetail(
    selectedFile ? selectedFile.id : null,
    selectedFile,
  );

  const activeFile = fileDetail ? { ...selectedFile, ...fileDetail } : selectedFile;

  useEffect(() => {
    const dirId = activeFile?.directoryId;
    if (!dirId || currentFolder || folders.length === 0) return;

    const parentFolder = folders.find((f) => String(f.id) === String(dirId));
    if (parentFolder) {
      handleOpenFolder(parentFolder);
    }
  }, [activeFile?.directoryId, currentFolder, folders, handleOpenFolder]);

  const clearFileFromUrl = () => {
    setSelectedFile(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("fileId");
        return next;
      },
      { replace: true },
    );
  };

  const handleOpenFile = (file: FileItem) => {
    setSelectedFile(file);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("fileId", String(file.id));
      return next;
    });
  };

  const handleToolbarGoToRoot = () => {
    clearFileFromUrl();
    handleGoToRoot();
  };

  const handleSelectDocumentFromChat = (documentId: number | string) => {
    const allFiles = [
      ...(recentFiles || []),
      ...(folderFiles || []),
      ...(searchResults || []),
    ];
    const target = allFiles.find((f) => String(f.id) === String(documentId));

    setSelectedFile(
      target || {
        id: documentId,
        name: "Đang tải tài liệu...",
        size: "",
        uploader: "",
        fileExtension: "pdf",
      },
    );

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("fileId", String(documentId));
      return next;
    });
  };

  const handleDownloadFile = async () => {
    if (!activeFile) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(activeFile.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = activeFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Lỗi khi tải file:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleActiveFileLike = () => {
    if (!activeFile) return;
    handleToggleLike(activeFile.id);
    handleToggleFileLike(activeFile.id, !activeFile.isLiked);
  };

  if (isPageLoading) {
    return (
      <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <UICard key={i} className="flex flex-col gap-3">
            <Skeleton className="size-10 rounded-ui-control" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </UICard>
        ))}
      </div>
    );
  }

  const layoutClass =
    viewMode === "grid"
      ? "grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : "divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface";

  const resolvedDirId = activeFile?.directoryId ?? currentFolder?.id ?? 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-app-gap transition-all duration-base ease-lg-out",
        isClassAIOpen && "lg:mr-[480px]", // lg-audit-ignore: aligns with fixed 480px AI sidebar drawer
      )}
    >
      <DocumentToolbar
        currentFolder={currentFolder}
        currentFileName={
          activeFile ? (activeFile as { title?: string }).title || activeFile.name : null
        }
        folders={folders}
        onGoToRoot={handleToolbarGoToRoot}
        onBackToFolder={clearFileFromUrl}
        onSearch={handleSearch}
        onCreateFolder={handleCreateFolder}
        onUploadDocument={handleUploadDocument}
        onOpenAIChat={() => setIsClassAIOpen(true)}
        isViewingFile={!!activeFile}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        isClassAIOpen={isClassAIOpen}
      />

      {activeFile ? (
        <div className="flex flex-col gap-6 lg:flex-row">
          <DocumentPreview
            key={`preview-${activeFile.id}-${resolvedDirId}`}
            file={activeFile}
            directoryId={resolvedDirId}
            onOpenFullScreen={() => setIsViewerOpen(true)}
            onToggleLike={handleToggleActiveFileLike}
            isLiking={isTogglingLike}
          />
          <DocumentSidebar
            file={activeFile}
            classId={classId}
            onDownload={handleDownloadFile}
            onToggleLike={handleToggleActiveFileLike}
            onEdit={() => console.log("Edit")}
            onDelete={async () => {
              if (window.confirm("Bạn có chắc chắn muốn xóa tài liệu này?")) {
                const deleted = await handleDeleteFile(activeFile.id);
                if (deleted) {
                  clearFileFromUrl();
                }
              }
            }}
          />
        </div>
      ) : isSearching ? (
        <section>
          <UISectionHeader
            title={`Kết quả tìm kiếm cho "${searchQuery}"`}
            action={
              <span className="text-ui-subhead tabular-nums text-ink-2">
                {displayedFiles.length} mục
              </span>
            }
          />

          {isSearchLoading ? (
            <UICard className="flex items-center justify-center py-12">
              <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            </UICard>
          ) : displayedFiles.length > 0 ? (
            <div className={layoutClass}>
              {displayedFiles.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  viewMode={viewMode}
                  onClick={() => handleOpenFile(file)}
                  onEdit={handleRenameFile}
                  onDelete={handleDeleteFile}
                  onToggleLike={handleToggleFileLike}
                />
              ))}
            </div>
          ) : (
            <UICard>
              <EmptyState
                icon={<Icons.FolderOpen size={22} />}
                title="Không tìm thấy tài liệu phù hợp"
                body="Thử tìm kiếm với từ khóa ngắn gọn hơn."
              />
            </UICard>
          )}
        </section>
      ) : !currentFolder ? (
        folders.length > 0 ? (
          <section>
            <UISectionHeader
              title="Thư mục"
              action={
                <span className="text-ui-subhead tabular-nums text-ink-2">
                  {folders.length} thư mục
                </span>
              }
            />
            <div className={layoutClass}>
              {folders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onClick={handleOpenFolder}
                  onEdit={handleRenameFolder}
                  onDelete={handleDeleteFolder}
                  viewMode={viewMode}
                />
              ))}
            </div>
          </section>
        ) : (
          <UICard>
            <EmptyState
              icon={<Icons.FolderOpen size={22} />}
              title="Chưa có thư mục nào"
              body="Tạo thư mục đầu tiên để bắt đầu sắp xếp tài liệu cho lớp học."
            />
          </UICard>
        )
      ) : (
        <section>
          {isFolderLoading ? (
            <UICard className="flex items-center justify-center py-12">
              <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            </UICard>
          ) : folderFiles.length > 0 ? (
            <div className={layoutClass}>
              {folderFiles.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  viewMode={viewMode}
                  onClick={() => handleOpenFile(file)}
                  onEdit={handleRenameFile}
                  onDelete={handleDeleteFile}
                  onToggleLike={handleToggleFileLike}
                />
              ))}
            </div>
          ) : (
            <UICard>
              <EmptyState
                icon={<Icons.FolderOpen size={22} />}
                title="Thư mục trống"
                body="Chưa có tài liệu nào được tải lên thư mục này."
              />
            </UICard>
          )}
        </section>
      )}

      <DocumentViewerModal
        isOpen={isViewerOpen && !!activeFile}
        onClose={() => setIsViewerOpen(false)}
        documentId={activeFile?.id ?? null}
        initialFile={activeFile}
        onSelectDocument={handleSelectDocumentFromChat}
      />

      <DocumentAIChatSidebar
        isOpen={isClassAIOpen}
        onClose={() => setIsClassAIOpen(false)}
        file={null}
        classId={classId}
      />
    </div>
  );
};
