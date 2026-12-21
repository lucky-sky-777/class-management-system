import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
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
import { Card, ConfirmModal, EmptyState, LoadingState } from "@shared/components/ui";

export const DocumentPage = () => {
  const { classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");
  const showToast = useToastStore((state) => state.showToast);

  const [isClassAIOpen, setIsClassAIOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<FileItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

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

  const selectedFile = useMemo<FileItem | null>(() => {
    if (!fileIdFromUrl) return null;

    const allFiles = [
      ...(recentFiles || []),
      ...(folderFiles || []),
      ...(searchResults || []),
    ];
    const foundFile = allFiles.find(
      (f) => String(f.id) === String(fileIdFromUrl),
    );

    if (foundFile) return foundFile;

    return {
      id: fileIdFromUrl,
      name: "Đang tải thông tin tài liệu…",
      size: "",
      uploader: "",
      fileExtension: "pdf",
    };
  }, [fileIdFromUrl, recentFiles, folderFiles, searchResults]);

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
    if (parentFolder) {
      handleOpenFolder(parentFolder);
    }
  }, [activeFile?.directoryId, currentFolder, folders, handleOpenFolder]);

  const clearFileFromUrl = () => {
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
      showToast("Đã bắt đầu tải xuống tài liệu.", ToastType.SUCCESS);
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

  const handleConfirmDeleteActive = async () => {
    if (!confirmDeleteFile) return;
    setIsDeleting(true);
    try {
      const deleted = await handleDeleteFile(confirmDeleteFile.id);
      if (deleted) {
        showToast("Đã xóa tài liệu.", ToastType.SUCCESS);
        if (activeFile && String(activeFile.id) === String(confirmDeleteFile.id)) {
          clearFileFromUrl();
        }
      } else {
        showToast("Không thể xóa tài liệu.", ToastType.ERROR);
      }
    } finally {
      setIsDeleting(false);
      setConfirmDeleteFile(null);
    }
  };

  if (isPageLoading) {
    return <LoadingState size="lg" label="Đang tải tài liệu nhóm học…" />;
  }

  const gridClass =
    "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  const resolvedDirId = activeFile?.directoryId ?? currentFolder?.id ?? 0;

  return (
    <div className="space-y-5">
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
            onDelete={() => setConfirmDeleteFile(activeFile)}
          />
        </div>
      ) : isSearching ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-ink-2">
              Kết quả tìm kiếm cho{" "}
              <span className="font-semibold text-accent-strong">“{searchQuery}”</span>
            </h2>
            {!isSearchLoading && (
              <span className="text-xs tabular-nums text-ink-2">
                {displayedFiles.length} tài liệu
              </span>
            )}
          </div>

          {isSearchLoading ? (
            <LoadingState size="md" label="Đang tìm kiếm…" />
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
              <Card className="divide-y divide-hairline overflow-hidden">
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
              </Card>
            )
          ) : (
            <Card>
              <EmptyState
                icon={<Icons.FolderOpen size={20} />}
                title="Không tìm thấy tài liệu phù hợp"
                description="Thử tìm kiếm với từ khóa khác hoặc kiểm tra lại chính tả."
              />
            </Card>
          )}
        </section>
      ) : !currentFolder ? (
        folders.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wider text-ink-3 uppercase">
                Thư mục
              </h2>
              <span className="text-xs tabular-nums text-ink-2">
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
              <Card className="divide-y divide-hairline overflow-hidden">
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
              </Card>
            )}
          </section>
        ) : (
          <Card>
            <EmptyState
              icon={<Icons.FolderOpen size={20} />}
              title="Chưa có thư mục nào"
              description="Nhấn “Thư mục mới” trên thanh công cụ để bắt đầu phân loại tài liệu của nhóm."
            />
          </Card>
        )
      ) : (
        <section className="space-y-4">
          {isFolderLoading ? (
            <LoadingState size="md" label="Đang mở thư mục…" />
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
              <Card className="divide-y divide-hairline overflow-hidden">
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
              </Card>
            )
          ) : (
            <Card>
              <EmptyState
                icon={<Icons.FolderOpen size={20} />}
                title="Thư mục chưa có tài liệu"
                description="Nhấn “Tải lên” để thêm tệp học tập vào thư mục này."
              />
            </Card>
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

      <ConfirmModal
        isOpen={Boolean(confirmDeleteFile)}
        onClose={() => !isDeleting && setConfirmDeleteFile(null)}
        onConfirm={handleConfirmDeleteActive}
        isLoading={isDeleting}
        variant="danger"
        title="Xóa tài liệu?"
        description={
          <>
            Bạn có chắc chắn muốn xóa{" "}
            <strong className="break-all font-semibold text-ink">
              “{confirmDeleteFile?.name}”
            </strong>{" "}
            không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xóa tài liệu"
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
