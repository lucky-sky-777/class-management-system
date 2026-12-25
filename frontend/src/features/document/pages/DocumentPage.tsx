import { useClassAccess } from "@shared/hooks/useClassAccess";
import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { classDocumentsPath, classFolderPath } from "@app/router/paths";
import { readFileId } from "@app/router/params";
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
import { ApiError } from "@services/api-client";
import { ToastType } from "@shared/domain/enums";
import { Card, ConfirmModal, EmptyState, LoadingState } from "@shared/components/ui";

export const DocumentPage = () => {
  const { classId } = useParams();
  return classId ? <ClassDocuments key={classId} classId={classId} /> : null;
};

function ClassDocuments({ classId }: { classId: string }) {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const { search, hash, state } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = readFileId(searchParams);
  const showToast = useToastStore((state) => state.showToast);

  const access = useClassAccess(classId);
  const owns = (id?: number) => access?.user_id != null && String(access.user_id) === String(id);
  const canManageFile = (file: FileItem) => access?.manage_document || owns(file.uploaderId);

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
    resetSearch,
    handleSearch,
    handleCreateFolder,
    handleRenameFolder,
    handleDeleteFolder,
    handleRenameFile,
    handleDeleteFile,
    handleUploadDocument,
    handleRetryDocument,
    handleToggleFileLike,
  } = useClassDocuments(classId, folderId);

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
    // Older file links omit the folder. Restore it without adding a history entry.
    if (!fileIdFromUrl || folderId || !dirId) return;
    if (folders.some((folder) => String(folder.id) === String(dirId))) {
      navigate(
        { pathname: classFolderPath(classId, dirId), search, hash },
        { replace: true, state },
      );
    }
  }, [activeFile?.directoryId, fileIdFromUrl, folderId, folders, classId, navigate, search, hash, state]);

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
    resetSearch();
    const next = new URLSearchParams(searchParams);
    next.delete("fileId");
    navigate({ pathname: classDocumentsPath(classId), search: next.toString() }, { replace: !folderId });
  };

  const handleSelectDocumentFromChat = (documentId: number | string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("fileId", String(documentId));
      return next;
    });
  };

  const retryDocument = async (id: string | number) => {
    try {
      await handleRetryDocument(id);
      showToast("Đã gửi yêu cầu xử lý lại tài liệu.", ToastType.SUCCESS);
    } catch (error) {
      showToast(
        error instanceof ApiError && error.status === 404
          ? error.message
          : "Không thể xử lý lại tài liệu. Vui lòng thử lại sau.",
        ToastType.ERROR,
      );
    }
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

  if (folderId && !currentFolder) {
    return (
      <EmptyState
        title="Không thể mở thư mục"
        description="Thư mục không tồn tại hoặc bạn không có quyền truy cập."
        action={<Link to={classDocumentsPath(classId)}>Tất cả thư mục</Link>}
      />
    );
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
        onCreateFolder={access?.manage_directory ? handleCreateFolder : undefined}
        onUploadDocument={access?.user_id != null ? handleUploadDocument : undefined}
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
            onDelete={canManageFile(activeFile) ? () => setConfirmDeleteFile(activeFile) : undefined}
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
                    onEdit={canManageFile(file) ? handleRenameFile : undefined}
                    onDelete={canManageFile(file) ? handleDeleteFile : undefined}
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
                    onEdit={canManageFile(file) ? handleRenameFile : undefined}
                    onDelete={canManageFile(file) ? handleDeleteFile : undefined}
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
                    to={{ pathname: classFolderPath(classId, folder.id), search }}
                    canManage={Boolean(access?.manage_directory || owns(folder.creator_user_id))}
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
                    to={{ pathname: classFolderPath(classId, folder.id), search }}
                    canManage={Boolean(access?.manage_directory || owns(folder.creator_user_id))}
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
                    onRetry={canManageFile(file) ? retryDocument : undefined}
                    onClick={() => handleOpenFile(file)}
                    onEdit={canManageFile(file) ? handleRenameFile : undefined}
                    onDelete={canManageFile(file) ? handleDeleteFile : undefined}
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
                    onRetry={canManageFile(file) ? retryDocument : undefined}
                    onClick={() => handleOpenFile(file)}
                    onEdit={canManageFile(file) ? handleRenameFile : undefined}
                    onDelete={canManageFile(file) ? handleDeleteFile : undefined}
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
}
