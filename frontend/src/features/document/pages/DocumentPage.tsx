import { useState, useEffect, useMemo } from "react";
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
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { Modal } from "@shared/components/ui/Modal";
import { Input } from "@shared/components/ui/Input";
import { Button } from "@shared/components/ui/Button";
import { EmptyState, LoadingPanel } from "@shared/components/ui/States";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const DocumentPage = () => {
  const { classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");
  const showToast = useToastStore((s) => s.showToast);

  const [isClassAIOpen, setIsClassAIOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");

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

  const matchedFile = useMemo(() => {
    if (!fileIdFromUrl) return null;
    const all = [...recentFiles, ...folderFiles, ...searchResults];
    return (
      all.find((f) => String(f.id) === String(fileIdFromUrl)) ?? {
        id: fileIdFromUrl,
        name: "Đang tải thông tin tài liệu…",
        size: "",
        uploader: "",
        fileExtension: "pdf",
      }
    );
  }, [fileIdFromUrl, recentFiles, folderFiles, searchResults]);

  const { fileDetail, handleToggleLike, isTogglingLike } = useDocumentDetail(
    fileIdFromUrl,
    matchedFile,
  );

  const activeFile = matchedFile
    ? fileDetail
      ? { ...matchedFile, ...fileDetail }
      : matchedFile
    : null;

  useEffect(() => {
    const dirId = activeFile?.directoryId;
    if (!dirId || currentFolder || folders.length === 0) return;
    const parentFolder = folders.find((f) => String(f.id) === String(dirId));
    if (parentFolder) {
      void handleOpenFolder(parentFolder);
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
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleActiveFileLike = () => {
    if (!activeFile) return;
    void handleToggleLike(activeFile.id);
    void handleToggleFileLike(activeFile.id, !activeFile.isLiked);
  };

  const handleConfirmDelete = async () => {
    if (!activeFile) return;
    const deleted = await handleDeleteFile(activeFile.id);
    setIsDeleteConfirmOpen(false);
    if (deleted) {
      showToast("Đã xóa tài liệu.", ToastType.SUCCESS);
      clearFileFromUrl();
    } else {
      showToast("Không thể xóa tài liệu.", ToastType.ERROR);
    }
  };

  const handleSaveRename = async () => {
    if (!activeFile || !renameValue.trim()) return;
    try {
      await handleRenameFile(activeFile.id, renameValue.trim());
      setRenameModalOpen(false);
      showToast("Đã cập nhật tên tài liệu.", ToastType.SUCCESS);
    } catch {
      showToast("Không thể đổi tên tài liệu.", ToastType.ERROR);
    }
  };

  if (isPageLoading) {
    return <LoadingPanel label="Đang tải tài liệu lớp học…" />;
  }

  const gridClass = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4";
  const listContainerClass =
    "bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl overflow-hidden";
  const resolvedDirId = activeFile?.directoryId ?? currentFolder?.id ?? 0;

  return (
    <div
      className={`transition-[margin-right] duration-200 ease-[var(--ease-drawer)] ${
        isClassAIOpen ? "lg:mr-[440px]" : ""
      }`}
    >
      <DocumentToolbar
        currentFolder={currentFolder}
        currentFileName={activeFile?.name ?? null}
        folders={folders}
        onGoToRoot={() => {
          clearFileFromUrl();
          handleGoToRoot();
        }}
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
            onEdit={() => {
              setRenameValue(activeFile.name);
              setRenameModalOpen(true);
            }}
            onDelete={() => setIsDeleteConfirmOpen(true)}
          />
        </div>
      ) : isSearching ? (
        <section className="space-y-4">
          <h2 className="text-[14px] font-medium text-[var(--ink-2)]">
            Kết quả tìm kiếm cho “{searchQuery}”
          </h2>
          {isSearchLoading ? (
            <LoadingPanel label="Đang tìm kiếm…" />
          ) : displayedFiles.length > 0 ? (
            <div className={viewMode === "grid" ? gridClass : listContainerClass}>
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
            <EmptyState
              icon={<FolderOpen size={20} />}
              title="Không tìm thấy tài liệu phù hợp"
              description="Thử từ khóa khác ngắn gọn hơn."
            />
          )}
        </section>
      ) : !currentFolder ? (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">
              Thư mục
            </h2>
            {folders.length > 0 ? (
              <div className={viewMode === "grid" ? gridClass : listContainerClass}>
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
            ) : (
              <EmptyState
                icon={<FolderOpen size={20} />}
                title="Chưa có thư mục nào"
                description="Tạo thư mục mới để bắt đầu phân loại và tải tài liệu."
              />
            )}
          </section>

          {recentFiles.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">
                Tài liệu gần đây
              </h2>
              <div className={viewMode === "grid" ? gridClass : listContainerClass}>
                {recentFiles.map((file) => (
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
            </section>
          ) : null}
        </div>
      ) : (
        <section>
          {isFolderLoading ? (
            <LoadingPanel label="Đang tải tệp trong thư mục…" />
          ) : folderFiles.length > 0 ? (
            <div className={viewMode === "grid" ? gridClass : listContainerClass}>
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
            <EmptyState
              icon={<FolderOpen size={20} />}
              title="Thư mục chưa có tài liệu"
              description="Nhấn Tải lên để thêm tài liệu đầu tiên vào thư mục này."
            />
          )}
        </section>
      )}

      <DocumentViewerModal
        isOpen={isViewerOpen && Boolean(activeFile)}
        onClose={() => setIsViewerOpen(false)}
        documentId={activeFile?.id ?? null}
        initialFile={activeFile}
        onSelectDocument={(docId) => {
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("fileId", String(docId));
            return next;
          });
        }}
      />

      <DocumentAIChatSidebar
        isOpen={isClassAIOpen}
        onClose={() => setIsClassAIOpen(false)}
        file={null}
        classId={classId}
      />

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        tone="danger"
        title="Xóa tài liệu?"
        description="Hành động này sẽ xóa vĩnh viễn tài liệu khỏi hệ thống."
        confirmLabel="Xóa tài liệu"
      />

      <Modal
        isOpen={renameModalOpen}
        onClose={() => setRenameModalOpen(false)}
        size="sm"
        title="Đổi tên tài liệu"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRenameModalOpen(false)}
            >
              Hủy
            </Button>
            <Button variant="accent" size="sm" onClick={handleSaveRename}>
              Lưu tên mới
            </Button>
          </>
        }
      >
        <Input
          label="Tên hiển thị"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          placeholder="Nhập tên tài liệu…"
        />
      </Modal>
    </div>
  );
};
