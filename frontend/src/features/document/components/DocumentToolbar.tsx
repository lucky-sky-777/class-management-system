import React, { useState } from "react";
import { Icons, SegmentedControl } from "@/components/lg";
import { cn } from "@/lib/cn";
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
        className={cn(
          "flex flex-col justify-between gap-3 rounded-ui-card border border-hairline bg-surface p-3",
          isClassAIOpen ? "items-start" : "lg:flex-row lg:items-center",
        )}
      >
        <nav
          aria-label="Đường dẫn thư mục"
          className="no-scrollbar min-w-0 flex-1 overflow-x-auto"
        >
          <ol className="flex items-center gap-1.5 whitespace-nowrap text-ui-callout font-medium text-ink">
            <li className="inline-flex shrink-0 items-center gap-1.5">
              <Icons.Folder size={16} className="shrink-0 text-ink-3" />
              <button
                type="button"
                onClick={onGoToRoot}
                className={cn(
                  "rounded-ui-control hover:underline",
                  !currentFolder && !currentFileName
                    ? "font-semibold text-ink"
                    : "text-ink-2 hover:text-ink",
                )}
              >
                Tài liệu lớp
              </button>
            </li>

            {currentFolder && (
              <li className="inline-flex min-w-0 items-center gap-1.5">
                <Icons.ChevronRight size={14} className="shrink-0 text-ink-3" />
                {currentFileName ? (
                  <button
                    type="button"
                    onClick={onBackToFolder}
                    title={currentFolder.name}
                    className="max-w-44 truncate text-ink-2 hover:text-ink hover:underline"
                  >
                    {formatBreadcrumbName(currentFolder.name, 20)}
                  </button>
                ) : (
                  <span
                    title={currentFolder.name}
                    aria-current="page"
                    className="max-w-64 truncate font-semibold text-ink"
                  >
                    {formatBreadcrumbName(currentFolder.name, 30)}
                  </span>
                )}
              </li>
            )}

            {currentFileName && (
              <li className="inline-flex min-w-0 items-center gap-1.5">
                <Icons.ChevronRight size={14} className="shrink-0 text-ink-3" />
                <span
                  title={currentFileName}
                  aria-current="page"
                  className="max-w-64 truncate font-semibold text-ink"
                >
                  {formatBreadcrumbName(currentFileName, 30)}
                </span>
              </li>
            )}
          </ol>
        </nav>

        <div
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-2",
            isClassAIOpen ? "w-full justify-start" : "w-full lg:w-auto lg:justify-end",
          )}
        >
          <div className="min-w-44 flex-1 sm:max-w-60">
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={
                currentFolder ? "Tìm trong thư mục…" : "Tìm trong lớp học…"
              }
              aria-label="Tìm kiếm tài liệu lớp"
              leftIcon={<Icons.Search size={15} />}
            />
          </div>

          {!isViewingFile && (
            <SegmentedControl
              aria-label="Chế độ hiển thị"
              size="sm"
              value={viewMode}
              onChange={onViewModeChange}
              options={[
                { value: "list", label: <Icons.List size={16} /> },
                { value: "grid", label: <Icons.Grid size={16} /> },
              ]}
            />
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreateFolderModalOpen(true)}
            leftIcon={<Icons.Plus size={14} />}
          >
            <span className="hidden sm:inline">Thư mục mới</span>
            <span className="sm:hidden">Thư mục</span>
          </Button>

          {!isViewingFile && onOpenAIChat && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenAIChat}
              title="Hỏi AI về toàn bộ tài liệu trong lớp"
              leftIcon={<Icons.Assistant size={15} />}
            >
              <span className="hidden sm:inline">Hỏi AI</span>
              <span className="sm:hidden">AI</span>
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsUploadModalOpen(true)}
            leftIcon={<Icons.Upload size={14} />}
          >
            Tải lên
          </Button>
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
