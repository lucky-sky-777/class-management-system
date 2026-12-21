import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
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
import {
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  LoadingState,
} from "@shared/components/ui";

export const DocumentPage = () => {
  const { classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");
  const showToast = useToastStore((state) => state.showToast);

  const [isClassAIOpen, setIsClassAIOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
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
    return <LoadingState size="lg" label="Đang tải tài liệu lớp học…" />;
  }

  const resolvedDirId = activeFile?.directoryId ?? currentFolder?.id ?? 0;

  return (
    <div className="space-y-4">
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
        externalCreateFolderOpen={isCreateFolderOpen}
        onExternalCreateFolderClose={() => setIsCreateFolderOpen(false)}
      />

      {activeFile ? (
        <div className="flex flex-col gap-5 lg:flex-row">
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
      ) : (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* Desktop Folder Navigation Rail */}
          <Card className="hidden w-60 shrink-0 lg:block">
            <div className="flex items-center justify-between border-b border-hairline px-3.5 py-2.5">
              <span className="text-xs font-semibold text-ink">
                Thư mục ({folders.length})
              </span>
              <button
                type="button"
                onClick={() => setIsCreateFolderOpen(true)}
                aria-label="Tạo thư mục mới"
                title="Tạo thư mục mới"
                className="grid size-6 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                <Icons.Plus size={14} />
              </button>
            </div>

            <nav
              aria-label="Danh sách thư mục lớp học"
              className="custom-scrollbar max-h-[34rem] space-y-0.5 overflow-y-auto p-1.5"
            >
              <button
                type="button"
                onClick={handleToolbarGoToRoot}
                className={cn(
                  "flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-sm transition-colors duration-fast",
                  !currentFolder && !isSearching
                    ? "bg-accent/10 font-medium text-accent-strong"
                    : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                )}
              >
                <Icons.FolderOpen size={16} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">Tất cả thư mục</span>
              </button>

              {folders.map((folder) => {
                const isSelected = currentFolder?.id === folder.id && !isSearching;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => handleOpenFolder(folder)}
                    title={folder.name}
                    className={cn(
                      "flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-sm transition-colors duration-fast",
                      isSelected
                        ? "bg-accent/10 font-medium text-accent-strong"
                        : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <Icons.Folder size={16} className="shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{folder.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-ink-3">
                      {folder.itemCount ?? 0}
                    </span>
                  </button>
                );
              })}

              {folders.length === 0 && (
                <p className="px-2.5 py-4 text-center text-xs text-ink-3">
                  Chưa có thư mục nào.
                </p>
              )}
            </nav>
          </Card>

          {/* Main Explorer Content */}
          <div className="min-w-0 flex-1 space-y-4">
            {isSearching ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-medium text-ink-2">
                    Kết quả tìm kiếm cho{" "}
                    <span className="font-semibold text-accent-strong">
                      “{searchQuery}”
                    </span>
                  </h2>
                  {!isSearchLoading && (
                    <span className="text-xs tabular-nums text-ink-3">
                      {displayedFiles.length} tài liệu
                    </span>
                  )}
                </div>

                {isSearchLoading ? (
                  <Card>
                    <LoadingState size="md" label="Đang tìm kiếm…" />
                  </Card>
                ) : displayedFiles.length > 0 ? (
                  viewMode === "grid" ? (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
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
                    <Card>
                      <div className="hidden grid-cols-12 gap-4 border-b border-hairline bg-surface-2/70 px-4 py-2.5 text-xs font-medium text-ink-2 md:grid">
                        <span className="col-span-6">Tên tài liệu</span>
                        <span className="col-span-2">Định dạng</span>
                        <span className="col-span-2">Người đăng</span>
                        <span className="col-span-2 text-right">Thao tác</span>
                      </div>
                      <div className="divide-y divide-hairline">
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
                viewMode === "grid" ? (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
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
                  <Card className="divide-y divide-hairline">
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
                )
              ) : (
                <Card>
                  <EmptyState
                    icon={<Icons.FolderOpen size={20} />}
                    title="Chưa có thư mục nào"
                    description="Tạo thư mục đầu tiên để bắt đầu phân loại và chia sẻ tài liệu cho lớp."
                    action={
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsCreateFolderOpen(true)}
                        leftIcon={<Icons.Plus size={15} />}
                      >
                        Tạo thư mục
                      </Button>
                    }
                  />
                </Card>
              )
            ) : (
              <section className="space-y-3">
                {isFolderLoading ? (
                  <Card>
                    <LoadingState size="md" label="Đang mở thư mục…" />
                  </Card>
                ) : folderFiles.length > 0 ? (
                  viewMode === "grid" ? (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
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
                    <Card>
                      <div className="hidden grid-cols-12 gap-4 border-b border-hairline bg-surface-2/70 px-4 py-2.5 text-xs font-medium text-ink-2 md:grid">
                        <span className="col-span-6">Tên tài liệu</span>
                        <span className="col-span-2">Định dạng</span>
                        <span className="col-span-2">Người đăng</span>
                        <span className="col-span-2 text-right">Thao tác</span>
                      </div>
                      <div className="divide-y divide-hairline">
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
                    </Card>
                  )
                ) : (
                  <Card>
                    <EmptyState
                      icon={<Icons.FolderOpen size={20} />}
                      title="Thư mục chưa có tài liệu"
                      description="Nhấn “Tải lên” trên thanh công cụ để thêm tệp học tập vào thư mục này."
                    />
                  </Card>
                )}
              </section>
            )}
          </div>
        </div>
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
