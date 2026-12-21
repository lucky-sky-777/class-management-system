import React, { useState } from "react";
import {
  Folder,
  ChevronRight,
  Search,
  Plus,
  Upload,
  MessageSquare,
  LayoutGrid,
  List,
  X,
} from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { UploadDocumentModal } from "@features/document/components/UploadDocumentModal";
import { CreateFolderModal } from "@features/document/components/CreateFolderModal";
import { Button } from "@shared/components/ui/Button";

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
        className={`flex flex-col justify-between gap-3.5 mb-6 ${
          isClassAIOpen ? "items-start" : "xl:flex-row xl:items-center"
        }`}
      >
        {/* Breadcrumbs */}
        <nav
          aria-label="Đường dẫn thư mục"
          className="flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink-1)] min-w-0 flex-1"
        >
          <button
            type="button"
            onClick={onGoToRoot}
            className={`inline-flex items-center gap-1.5 shrink-0 hover:text-[var(--ink-1)] transition-colors ${
              !currentFolder && !currentFileName
                ? "text-[var(--ink-1)]"
                : "text-[var(--ink-3)] font-medium"
            }`}
          >
            <Folder size={17} strokeWidth={1.75} className="text-[var(--ink-3)]" aria-hidden="true" />
            <span>Tài liệu</span>
          </button>

          {currentFolder ? (
            <>
              <ChevronRight size={15} className="text-[var(--ink-4)] shrink-0" aria-hidden="true" />
              {currentFileName ? (
                <button
                  type="button"
                  onClick={onBackToFolder}
                  title={currentFolder.name}
                  className="truncate max-w-[160px] sm:max-w-[220px] text-[var(--ink-3)] hover:text-[var(--ink-1)] font-medium transition-colors"
                >
                  {currentFolder.name}
                </button>
              ) : (
                <span
                  title={currentFolder.name}
                  className="truncate max-w-[200px] sm:max-w-[320px] text-[var(--ink-1)]"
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
                title={currentFileName}
                className="truncate min-w-0 text-[var(--ink-1)]"
              >
                {currentFileName}
              </span>
            </>
          ) : null}
        </nav>

        {/* Controls */}
        <div
          className={`flex items-center gap-2 flex-wrap min-w-0 ${
            isClassAIOpen
              ? "w-full justify-start"
              : "w-full xl:w-auto xl:justify-end"
          }`}
        >
          <div className="relative flex-1 min-w-[160px] sm:max-w-[240px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              aria-label="Tìm tài liệu"
              placeholder={
                currentFolder ? "Tìm trong thư mục…" : "Tìm trong lớp học…"
              }
              onChange={(e) => onSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-8 rounded-full bg-[var(--bg-surface)] border border-[var(--rule-md)] text-[13px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] outline-none focus:border-[var(--primary-text)] focus:shadow-[0_0_0_3px_var(--primary-fill)] transition-[border-color,box-shadow] duration-150"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearch("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[var(--ink-3)] hover:text-[var(--ink-1)] rounded-full"
              >
                <X size={13} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {!isViewingFile ? (
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex items-center p-0.5 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)]"
            >
              <button
                type="button"
                aria-label="Chế độ lưới"
                aria-pressed={viewMode === "grid"}
                onClick={() => onViewModeChange("grid")}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <LayoutGrid size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Chế độ danh sách"
                aria-pressed={viewMode === "list"}
                onClick={() => onViewModeChange("list")}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <List size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsCreateFolderOpen(true)}
          >
            <Plus size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Thư mục mới</span>
            <span className="sm:hidden">Thư mục</span>
          </Button>

          {!isViewingFile && onOpenAIChat ? (
            <Button variant="secondary" size="sm" onClick={onOpenAIChat}>
              <MessageSquare size={14} aria-hidden="true" />
              <span>Hỏi AI</span>
            </Button>
          ) : null}

          <Button
            variant="accent"
            size="sm"
            onClick={() => setIsUploadOpen(true)}
          >
            <Upload size={14} aria-hidden="true" />
            <span>Tải lên</span>
          </Button>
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
