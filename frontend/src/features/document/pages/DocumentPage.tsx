import { useState, useEffect } from "react";
import { FolderOpen } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";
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
import { EmptyState } from "@shared/components/ui/EmptyState";
import { LoadingView } from "@shared/components/ui/Skeleton";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const DocumentPage = () => {
  const { classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");
  const showToast = useToastStore((s) => s.showToast);

  const [isClassAIOpen, setIsClassAIOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [confirmDeleteFileOpen, setConfirmDeleteFileOpen] = useState(false);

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
    const foundFile = allFiles.find(
      (f) => String(f.id) === String(fileIdFromUrl),
    );

    if (foundFile) {
      setSelectedFile((prev) =>
        prev && String(prev.id) === String(foundFile.id) ? prev : foundFile,
      );
      if (!currentFolder && foundFile.directoryId) {
        const parentFolder = folders.find(
          (folder) => String(folder.id) === String(foundFile.directoryId),
        );
        if (parentFolder) handleOpenFolder(parentFolder);
      }
    } else {
      setSelectedFile((prev) => {
        if (prev && String(prev.id) === String(fileIdFromUrl)) return prev;
        return {
          id: fileIdFromUrl,
          name: "Đang tải thông tin tài liệu…",
          size: "",
          uploader: "",
          fileExtension: "pdf",
        };
      });
    }
  }, [
    fileIdFromUrl,
    recentFiles,
    folderFiles,
    searchResults,
    currentFolder,
    folders,
    handleOpenFolder,
  ]);

  const { fileDetail, handleToggleLike, isTogglingLike } = useDocumentDetail(
    selectedFile ? selectedFile.id : null,
    selectedFile,
  );

  const activeFile = fileDetail
    ? { ...selectedFile, ...fileDetail }
    : selectedFile;

  useEffect(() => {
    const dirId = activeFile?.directoryId;
    if (!dirId || currentFolder || folders.length === 0) return;

    const parentFolder = folders.find((f) => String(f.id) === String(dirId));
    if (parentFolder) handleOpenFolder(parentFolder);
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
        name: "Đang tải tài liệu…",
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
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleActiveFileLike = () => {
    if (!activeFile) return;
    handleToggleLike(activeFile.id);
    handleToggleFileLike(activeFile.id, !activeFile.isLiked);
  };

  if (isPageLoading) {
    return <LoadingView label="Đang tải tài liệu…" />;
  }

  const gridClass =
    "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4";
  const resolvedDirId = activeFile?.directoryId ?? currentFolder?.id ?? 0;

  return (
    <div
      className={`transition-[margin] duration-200 ease-drawer ${
        isClassAIOpen ? "lg:mr-[440px]" : ""
      }`}
    >
      <div className="animate-fade-in">
        <DocumentToolbar
          currentFolder={currentFolder}
          currentFileName={
            activeFile
              ? (activeFile as typeof activeFile & { title?: string }).title ||
                activeFile.name
              : null
          }
          folders={folders}
          onGoToRoot={handleToolbarGoToRoot}
          onBackToFolder={clearFileFromUrl}
          onSearch={handleSearch}
          onCreateFolder={handleCreateFolder}
          onUploadDocument={handleUploadDocument}
          onOpenAIChat={() => setIsClassAIOpen(true)}
          isViewingFile={Boolean(activeFile)}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchQuery={searchQuery}
          isClassAIOpen={isClassAIOpen}
        />

        {activeFile ? (
          <div className="flex flex-col lg:flex-row gap-6">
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
              onEdit={() => {}}
              onDelete={() => setConfirmDeleteFileOpen(true)}
            />
          </div>
        ) : isSearching ? (
          <section className="space-y-3">
            <h2 className="text-[13.5px] font-medium text-[var(--ink-2)]">
              Kết quả tìm kiếm cho “{searchQuery}”
            </h2>
            {isSearchLoading ? (
              <LoadingView label="Đang tìm kiếm…" />
            ) : displayedFiles.length > 0 ? (
              viewMode === "grid" ? (
                <div className={gridClass}>
                  {displayedFiles.map((file) => (
                    <FilePreviewCard
                      key={file.id}
                      file={file}
                      viewMode="grid"
                      onClick={() => handleOpenFile(file)}
                      onEdit={handleRenameFile}
                      onDelete={handleDeleteFile}
                      onToggleLike={handleToggleFileLike}
                    />
                  ))}
                </div>
              ) : (
                <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
                  {displayedFiles.map((file) => (
                    <FilePreviewCard
                      key={file.id}
                      file={file}
                      viewMode="list"
                      onClick={() => handleOpenFile(file)}
                      onEdit={handleRenameFile}
                      onDelete={handleDeleteFile}
                      onToggleLike={handleToggleFileLike}
                    />
                  ))}
                </div>
              )
            ) : (
              <EmptyState
                icon={<FolderOpen size={20} strokeWidth={1.75} />}
                title="Không tìm thấy tài liệu phù hợp"
                description="Thử tìm với từ khóa khác ngắn gọn hơn."
              />
            )}
          </section>
        ) : !currentFolder ? (
          folders.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[13px] font-medium text-[var(--ink-3)]">
                  Thư mục
                </h2>
                <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                  {folders.length} thư mục
                </span>
              </div>
              {viewMode === "grid" ? (
                <div className={gridClass}>
                  {folders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onClick={handleOpenFolder}
                      onEdit={handleRenameFolder}
                      onDelete={handleDeleteFolder}
                      viewMode="grid"
                    />
                  ))}
                </div>
              ) : (
                <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
                  {folders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onClick={handleOpenFolder}
                      onEdit={handleRenameFolder}
                      onDelete={handleDeleteFolder}
                      viewMode="list"
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <EmptyState
              icon={<FolderOpen size={20} strokeWidth={1.75} />}
              title="Chưa có thư mục nào"
              description="Tạo thư mục đầu tiên để bắt đầu sắp xếp và chia sẻ tài liệu cho nhóm."
            />
          )
        ) : (
          <section>
            {isFolderLoading ? (
              <LoadingView label="Đang tải tệp…" />
            ) : folderFiles.length > 0 ? (
              viewMode === "grid" ? (
                <div className={gridClass}>
                  {folderFiles.map((file) => (
                    <FilePreviewCard
                      key={file.id}
                      file={file}
                      viewMode="grid"
                      onClick={() => handleOpenFile(file)}
                      onEdit={handleRenameFile}
                      onDelete={handleDeleteFile}
                      onToggleLike={handleToggleFileLike}
                    />
                  ))}
                </div>
              ) : (
                <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
                  {folderFiles.map((file) => (
                    <FilePreviewCard
                      key={file.id}
                      file={file}
                      viewMode="list"
                      onClick={() => handleOpenFile(file)}
                      onEdit={handleRenameFile}
                      onDelete={handleDeleteFile}
                      onToggleLike={handleToggleFileLike}
                    />
                  ))}
                </div>
              )
            ) : (
              <EmptyState
                icon={<FolderOpen size={20} strokeWidth={1.75} />}
                title="Thư mục này chưa có tài liệu"
                description="Nhấn “Tải lên” để thêm tệp mới vào thư mục này."
              />
            )}
          </section>
        )}

        <DocumentViewerModal
          isOpen={isViewerOpen && Boolean(activeFile)}
          onClose={() => setIsViewerOpen(false)}
          documentId={activeFile?.id ?? null}
          initialFile={activeFile}
          onSelectDocument={handleSelectDocumentFromChat}
        />

        <ConfirmDialog
          isOpen={confirmDeleteFileOpen}
          title="Xóa tài liệu này?"
          description={
            activeFile
              ? `Bạn có chắc muốn xóa “${activeFile.name}”? Hành động này không thể hoàn tác.`
              : "Hành động này không thể hoàn tác."
          }
          confirmLabel="Xóa tài liệu"
          tone="danger"
          onConfirm={async () => {
            setConfirmDeleteFileOpen(false);
            if (!activeFile) return;
            const deleted = await handleDeleteFile(activeFile.id);
            if (deleted) {
              clearFileFromUrl();
              showToast("Đã xóa tài liệu.", ToastType.SUCCESS);
            }
          }}
          onClose={() => setConfirmDeleteFileOpen(false)}
        />
      </div>

      <DocumentAIChatSidebar
        isOpen={isClassAIOpen}
        onClose={() => setIsClassAIOpen(false)}
        file={null}
        classId={classId}
      />
    </div>
  );
};
