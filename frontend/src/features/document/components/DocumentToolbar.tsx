import React, { useState } from "react";
import {
  Folder,
  ChevronRight,
  Search,
  Plus,
  Upload,
  MessageSquareText,
  LayoutGrid,
  List,
  X,
} from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { UploadDocumentModal } from "@features/document/components/UploadDocumentModal";
import { CreateFolderModal } from "@features/document/components/CreateFolderModal";

interface DocumentToolbarProps {
  currentFolder: FolderItem | null;
  currentFileName?: string | null;
  folders: FolderItem[];
  searchQuery: string;
  onGoToRoot: () => void;
  onBackToFolder?: () => void;
  onSearch: (term: string) => void;
  onCreateFolder: (name: string) => void;
  onUploadDocument?: (
    folderId: string,
    files: File[],
    description: string,
  ) => Promise<void>;
  onOpenAIChat?: () => void;
  isViewingFile?: boolean;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  isClassAIOpen?: boolean;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  currentFolder,
  currentFileName,
  folders,
  searchQuery,
  onGoToRoot,
  onBackToFolder,
  onSearch,
  onCreateFolder,
  onUploadDocument,
  onOpenAIChat,
  isViewingFile = false,
  viewMode,
  onViewModeChange,
  isClassAIOpen = false,
}) => {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);

  return (
    <>
      <div
        className={`flex flex-col gap-4 mb-6 ${
          isClassAIOpen ? "" : "lg:flex-row lg:items-center lg:justify-between"
        }`}
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Đường dẫn thư mục"
          className="flex items-center gap-1.5 text-[15px] font-medium min-w-0 flex-1"
        >
          <button
            type="button"
            onClick={onGoToRoot}
            className={`inline-flex items-center gap-1.5 shrink-0 rounded-[6px] px-1 py-0.5 transition-colors ${
              !currentFolder && !currentFileName
                ? "text-[var(--ink-1)] font-semibold"
                : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
            }`}
          >
            <Folder size={17} strokeWidth={1.75} className="text-[var(--accent)]" aria-hidden="true" />
            <span>Tài liệu</span>
          </button>

          {currentFolder ? (
            <>
              <ChevronRight size={15} className="text-[var(--ink-4)] shrink-0" aria-hidden="true" />
              {currentFileName ? (
                <button
                  type="button"
                  onClick={onBackToFolder}
                  className="text-[var(--ink-3)] hover:text-[var(--ink-1)] truncate max-w-[180px] transition-colors"
                  title={currentFolder.name}
                >
                  {currentFolder.name}
                </button>
              ) : (
                <span
                  className="text-[var(--ink-1)] font-semibold truncate max-w-[260px]"
                  title={currentFolder.name}
                >
                  {currentFolder.name}
                </span>
              )}
            </>
          ) : null}

          {currentFileName ? (
            <>
              <ChevronRight size={15} className="text-[var(--ink-4)] shrink-0" aria-hidden="true" />
              <span
                className="text-[var(--ink-1)] font-semibold truncate min-w-0"
                title={currentFileName}
              >
                {currentFileName}
              </span>
            </>
          ) : null}
        </nav>

        {/* Controls */}
        <div
          className={`flex items-center gap-2 flex-wrap ${
            isClassAIOpen ? "" : "lg:justify-end"
          }`}
        >
          <div className="relative flex-1 min-w-[160px] sm:flex-initial sm:w-[220px]">
            <Search
              size={15}
              strokeWidth={1.75}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Tìm trong lớp học"
              value={searchQuery}
              placeholder={
                currentFolder ? "Tìm trong thư mục…" : "Tìm trong nhóm…"
              }
              onChange={(e) => onSearch(e.target.value)}
              className="input-ui h-9 pl-9 pr-8 text-[13px]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearch("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-[6px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)]"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>

          {!isViewingFile ? (
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex items-center p-0.5 rounded-[9px] bg-[var(--bg-surface-2)] border border-[var(--rule)]"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Chế độ lưới"
                aria-pressed={viewMode === "grid"}
                className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-label="Chế độ danh sách"
                aria-pressed={viewMode === "list"}
                className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          ) : null}

          {!isViewingFile && onOpenAIChat ? (
            <button
              type="button"
              onClick={onOpenAIChat}
              className="btn-ui btn-ui-secondary btn-ui-sm h-9"
            >
              <MessageSquareText size={15} strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Hỏi AI</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setIsCreateFolderOpen(true)}
            className="btn-ui btn-ui-secondary btn-ui-sm h-9"
          >
            <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">Thư mục mới</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="btn-ui btn-ui-primary btn-ui-sm h-9"
          >
            <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Tải lên</span>
          </button>
        </div>
      </div>

      <UploadDocumentModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        folders={folders}
        defaultFolderId={currentFolder?.id}
        onUpload={onUploadDocument}
      />

      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        onSubmit={onCreateFolder}
      />
    </>
  );
};
