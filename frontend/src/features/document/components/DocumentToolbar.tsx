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
  X,
} from "lucide-react";
import { Button, Input } from "@shared/components/ui";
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
  onCreateFolder: (name: string) => void | Promise<void>;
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

function formatBreadcrumbName(name: string, maxLength = 28): string {
  if (!name || name.length <= maxLength) return name;
  const dotIndex = name.lastIndexOf(".");
  if (dotIndex > 0 && name.length - dotIndex <= 6) {
    const ext = name.slice(dotIndex);
    const baseName = name.slice(0, dotIndex);
    const keepStart = Math.max(8, maxLength - ext.length - 4);
    return `${baseName.slice(0, keepStart)}…${baseName.slice(-3)}${ext}`;
  }
  return `${name.slice(0, maxLength - 1)}…`;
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
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);

  return (
    <>
      <div
        className={`flex flex-col justify-between gap-4 ${
          isClassAIOpen ? "items-start" : "lg:flex-row lg:items-center"
        }`}
      >
        {/* Semantic Breadcrumb Navigation */}
        <nav
          aria-label="Đường dẫn thư mục"
          className="min-w-0 flex-1 overflow-x-auto no-scrollbar"
        >
          <ol className="flex items-center gap-1.5 text-base sm:text-lg font-bold text-[var(--ink-1)] whitespace-nowrap">
            <li className="inline-flex items-center gap-1.5 shrink-0">
              <Folder
                className="text-[var(--sky)] shrink-0"
                fill="currentColor"
                size={20}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onGoToRoot}
                className={`rounded-[var(--r-xs)] hover:underline transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                  !currentFolder && !currentFileName
                    ? "text-[var(--primary)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                Gốc
              </button>
            </li>

            {currentFolder && (
              <li className="inline-flex items-center gap-1.5 min-w-0">
                <ChevronRight
                  size={16}
                  className="text-[var(--ink-3)] shrink-0"
                  aria-hidden="true"
                />
                {currentFileName ? (
                  <button
                    type="button"
                    onClick={onBackToFolder}
                    title={currentFolder.name}
                    className="max-w-[140px] sm:max-w-[200px] truncate text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:underline rounded-[var(--r-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    {formatBreadcrumbName(currentFolder.name, 20)}
                  </button>
                ) : (
                  <span
                    title={currentFolder.name}
                    aria-current="page"
                    className="max-w-[220px] sm:max-w-[320px] truncate text-[var(--primary)]"
                  >
                    {formatBreadcrumbName(currentFolder.name, 30)}
                  </span>
                )}
              </li>
            )}

            {currentFileName && (
              <li className="inline-flex items-center gap-1.5 min-w-0">
                <ChevronRight
                  size={16}
                  className="text-[var(--ink-3)] shrink-0"
                  aria-hidden="true"
                />
                <span
                  title={currentFileName}
                  aria-current="page"
                  className="max-w-[180px] sm:max-w-[280px] truncate text-[var(--primary)]"
                >
                  {formatBreadcrumbName(currentFileName, 30)}
                </span>
              </li>
            )}
          </ol>
        </nav>

        {/* Actions */}
        <div
          className={`flex items-center gap-2 flex-wrap min-w-0 ${
            isClassAIOpen
              ? "w-full justify-start"
              : "w-full lg:w-auto lg:justify-end"
          }`}
        >
          {!isViewingFile && (
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] p-0.5 shrink-0"
            >
              <button
                type="button"
                aria-label="Chế độ lưới"
                aria-pressed={viewMode === "grid"}
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-[var(--r-sm)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                  viewMode === "grid"
                    ? "bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <LayoutGrid size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Chế độ danh sách"
                aria-pressed={viewMode === "list"}
                onClick={() => onViewModeChange("list")}
                className={`p-1.5 rounded-[var(--r-sm)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                  viewMode === "list"
                    ? "bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <List size={16} aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex-1 min-w-[160px] sm:max-w-[260px]">
            <Input
              type="search"
              value={searchQuery}
              aria-label={
                currentFolder
                  ? "Tìm kiếm trong thư mục này"
                  : "Tìm kiếm trong lớp học"
              }
              placeholder={
                currentFolder
                  ? "Tìm trong thư mục…"
                  : "Tìm trong lớp học…"
              }
              onChange={(e) => onSearch(e.target.value)}
              leftIcon={<Search size={15} />}
              wrapperClassName="h-9"
              className="py-1.5 [&::-webkit-search-cancel-button]:hidden"
              rightElement={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearch("")}
                    aria-label="Xóa tìm kiếm"
                    className="p-0.5 rounded-full text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                ) : null
              }
            />
          </div>

          <Button
            variant="outline"
            size="md"
            onClick={() => setIsCreateFolderModalOpen(true)}
            leftIcon={<Plus size={15} aria-hidden="true" />}
          >
            <span className="hidden sm:inline">Tạo thư mục</span>
            <span className="sm:hidden">Thư mục</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsUploadModalOpen(true)}
            leftIcon={<Upload size={15} aria-hidden="true" />}
          >
            Tải lên
          </Button>

          {!isViewingFile && onOpenAIChat && (
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenAIChat}
              title="Hỏi AI về toàn bộ tài liệu trong lớp"
              leftIcon={<Sparkles size={15} className="text-[var(--primary)]" aria-hidden="true" />}
              className="border-[var(--primary-border)] bg-[var(--primary-fill)] text-[var(--primary-text)] hover:brightness-95"
            >
              <span className="hidden sm:inline">Hỏi AI</span>
              <span className="sm:hidden">AI</span>
            </Button>
          )}
        </div>
      </div>

      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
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
