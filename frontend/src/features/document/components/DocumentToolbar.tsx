import React, { useState } from "react";
import {
  Folder,
  ChevronRight,
  Search,
  Plus,
  Upload,
  Sparkles,
  LayoutGrid,
  List,
} from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { UploadDocumentModal } from "@features/document/components/UploadDocumentModal";
import { CreateFolderModal } from "@features/document/components/CreateFolderModal";
import { Button } from "@shared/components/Button";

interface DocumentToolbarProps {
  currentFolder: FolderItem | null;
  currentFileName?: string | null;
  folders: FolderItem[];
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
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  currentFolder,
  currentFileName,
  folders,
  onGoToRoot,
  onBackToFolder,
  onSearch,
  onCreateFolder,
  onUploadDocument,
  onOpenAIChat,
  isViewingFile = false,
  viewMode,
  onViewModeChange,
}) => {
  const [isUpLoadModalOpen, setIsUpLoadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);

  const formatBreadcrumbName = (name: string, maxLength = 28): string => {
    if (!name || name.length <= maxLength) return name;

    const dotIndex = name.lastIndexOf(".");
    if (dotIndex > 0 && name.length - dotIndex <= 6) {
      const ext = name.slice(dotIndex);
      const baseName = name.slice(0, dotIndex);
      const keepStart = Math.max(8, maxLength - ext.length - 5);
      return `${baseName.slice(0, keepStart)}…${baseName.slice(-3)}${ext}`;
    }

    return `${name.slice(0, maxLength - 1)}…`;
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Breadcrumbs */}
        <nav
          aria-label="Đường dẫn thư mục"
          className="flex items-center gap-1.5 sm:gap-2 text-base sm:text-lg font-semibold text-[var(--ink-1)] min-w-0 flex-1"
        >
          <Folder
            className="text-[var(--sky)] shrink-0"
            fill="currentColor"
            size={20}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={onGoToRoot}
            className={`hover:underline transition-colors shrink-0 rounded px-1 py-0.5 ${
              !currentFolder && !currentFileName
                ? "text-[var(--primary-text)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
            }`}
          >
            Tài liệu gốc
          </button>

          {currentFolder && (
            <>
              <ChevronRight
                size={16}
                className="text-[var(--ink-4)] shrink-0"
                aria-hidden="true"
              />
              {currentFileName ? (
                <button
                  type="button"
                  onClick={onBackToFolder}
                  className="truncate max-w-[120px] sm:max-w-[180px] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:underline rounded px-1 py-0.5 transition-colors"
                  title={currentFolder.name}
                >
                  {formatBreadcrumbName(currentFolder.name, 20)}
                </button>
              ) : (
                <span
                  className="truncate max-w-[180px] sm:max-w-[300px] text-[var(--primary-text)]"
                  title={currentFolder.name}
                >
                  {formatBreadcrumbName(currentFolder.name, 30)}
                </span>
              )}
            </>
          )}

          {currentFileName && (
            <>
              <ChevronRight
                size={16}
                className="text-[var(--ink-4)] shrink-0"
                aria-hidden="true"
              />
              <span
                className="text-[var(--primary-text)] truncate min-w-0"
                title={currentFileName}
              >
                {formatBreadcrumbName(currentFileName, 32)}
              </span>
            </>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 flex-wrap w-full lg:w-auto">
          {!isViewingFile && (
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="flex bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] p-0.5"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Chế độ lưới"
                aria-pressed={viewMode === "grid"}
                title="Chế độ lưới"
                className={`p-1.5 rounded-[var(--r-sm)] transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-label="Chế độ danh sách"
                aria-pressed={viewMode === "list"}
                title="Chế độ danh sách"
                className={`p-1.5 rounded-[var(--r-sm)] transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <List size={16} />
              </button>
            </div>
          )}

          <div className="relative flex-1 sm:flex-none sm:w-48 lg:w-56 min-w-[160px]">
            <label htmlFor="doc-folder-search" className="sr-only">
              Tìm trong thư mục này
            </label>
            <div className="input-field h-9 bg-[var(--bg-surface)]">
              <Search
                size={14}
                className="text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <input
                id="doc-folder-search"
                type="text"
                placeholder="Tìm tài liệu…"
                onChange={(e) => onSearch(e.target.value)}
                className="text-xs py-1.5"
              />
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsCreateFolderModalOpen(true)}
            leftIcon={<Plus size={15} />}
            className="min-h-[36px]"
          >
            <span className="hidden sm:inline">Tạo thư mục</span>
            <span className="sm:hidden">Thư mục</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsUpLoadModalOpen(true)}
            leftIcon={<Upload size={15} />}
            className="min-h-[36px]"
          >
            Tải lên
          </Button>

          {!isViewingFile && onOpenAIChat && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenAIChat}
              title="Hỏi AI về toàn bộ tài liệu"
              leftIcon={<Sparkles size={15} className="text-[var(--teal)]" />}
              className="min-h-[36px] border-[var(--teal-border)] bg-[var(--teal-fill)] text-[var(--teal-text)] hover:opacity-90"
            >
              Hỏi AI
            </Button>
          )}
        </div>
      </div>

      <UploadDocumentModal
        isOpen={isUpLoadModalOpen}
        onClose={() => setIsUpLoadModalOpen(false)}
        folders={folders}
        defaultFolderId={currentFolder?.id}
        onUpload={onUploadDocument}
      />

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        onSubmit={onCreateFolder}
      />
    </>
  );
};
