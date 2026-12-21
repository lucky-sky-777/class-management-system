import React, { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { Button, SearchInput, Tabs } from "@shared/components/ui";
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
  externalCreateFolderOpen?: boolean;
  onExternalCreateFolderClose?: () => void;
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
  externalCreateFolderOpen = false,
  onExternalCreateFolderClose,
}) => {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);

  const createModalOpen = isCreateFolderModalOpen || externalCreateFolderOpen;
  const closeCreateModal = () => {
    setIsCreateFolderModalOpen(false);
    onExternalCreateFolderClose?.();
  };

  return (
    <>
      <div className="flex flex-col justify-between gap-3 rounded-[10px] border border-hairline bg-surface p-3.5 shadow-elev-1 lg:flex-row lg:items-center">
        <nav
          aria-label="Đường dẫn thư mục"
          className="no-scrollbar min-w-0 flex-1 overflow-x-auto"
        >
          <ol className="flex items-center gap-1.5 whitespace-nowrap text-sm">
            <li className="inline-flex shrink-0 items-center gap-1.5">
              <Icons.Folder size={16} className="shrink-0 text-ink-3" />
              <button
                type="button"
                onClick={onGoToRoot}
                className={cn(
                  "cursor-pointer rounded hover:underline",
                  !currentFolder && !currentFileName
                    ? "font-semibold text-ink"
                    : "text-ink-2 hover:text-ink",
                )}
              >
                Tất cả thư mục
              </button>
            </li>

            {currentFolder && (
              <li className="inline-flex min-w-0 items-center gap-1.5">
                <Icons.ChevronRight size={14} className="shrink-0 text-ink-4" />
                {currentFileName ? (
                  <button
                    type="button"
                    onClick={onBackToFolder}
                    title={currentFolder.name}
                    className="max-w-44 cursor-pointer truncate text-ink-2 hover:text-ink hover:underline"
                  >
                    {formatBreadcrumbName(currentFolder.name, 22)}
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
                <Icons.ChevronRight size={14} className="shrink-0 text-ink-4" />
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

        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
          <div className="min-w-44 flex-1 sm:w-56 sm:flex-none">
            <SearchInput
              value={searchQuery}
              onChange={onSearch}
              placeholder={
                currentFolder ? "Tìm trong thư mục…" : "Tìm trong lớp học…"
              }
            />
          </div>

          {!isViewingFile && (
            <Tabs
              variant="segmented"
              value={viewMode}
              onChange={onViewModeChange}
              ariaLabel="Chế độ hiển thị tài liệu"
              items={[
                { id: "grid", label: <Icons.Grid size={15} /> },
                { id: "list", label: <Icons.List size={15} /> },
              ]}
            />
          )}

          <Button
            variant="outline"
            size="md"
            onClick={() => setIsCreateFolderModalOpen(true)}
            leftIcon={<Icons.Plus size={15} />}
            className="lg:hidden"
          >
            Thư mục
          </Button>

          {!isViewingFile && onOpenAIChat && (
            <Button
              variant="outline"
              size="md"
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
            size="md"
            onClick={() => setIsUploadModalOpen(true)}
            leftIcon={<Icons.Upload size={15} />}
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
        isOpen={createModalOpen}
        onClose={closeCreateModal}
        onSubmit={onCreateFolder}
      />
    </>
  );
};
