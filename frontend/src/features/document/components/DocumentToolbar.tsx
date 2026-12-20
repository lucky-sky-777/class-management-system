import React, { useState } from "react";
import {
  Button,
  Icons,
  SearchField,
  SegmentedControl,
  UICard,
} from "@/components/lg";
import type { FolderItem } from "@features/document/types";
import { UploadDocumentModal } from "@features/document/components/UploadDocumentModal";
import { CreateFolderModal } from "@features/document/components/CreateFolderModal";
import { cn } from "@/lib/cn";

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
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);

  const formatBreadcrumbName = (name: string, maxLength = 28): string => {
    if (!name || name.length <= maxLength) return name;
    const dotIndex = name.lastIndexOf(".");
    if (dotIndex > 0 && name.length - dotIndex <= 6) {
      const ext = name.slice(dotIndex);
      const baseName = name.slice(0, dotIndex);
      const keepStart = Math.max(8, maxLength - ext.length - 5);
      return `${baseName.slice(0, keepStart)}...${baseName.slice(-3)}${ext}`;
    }
    return `${name.slice(0, maxLength - 3)}...`;
  };

  return (
    <>
      <UICard
        className={cn(
          "flex flex-col gap-3",
          !isClassAIOpen && "xl:flex-row xl:items-center xl:justify-between",
        )}
      >
        <nav aria-label="Đường dẫn thư mục" className="flex min-w-0 flex-1 items-center gap-1.5 text-ui-title-3">
          <Icons.Folder size={18} className="shrink-0 text-ink-2" />
          <button
            type="button"
            onClick={onGoToRoot}
            className={cn(
              "shrink-0 transition-colors hover:underline",
              !currentFolder && !currentFileName ? "text-ink" : "text-ink-2 hover:text-ink",
            )}
          >
            Gốc
          </button>

          {currentFolder && (
            <>
              <Icons.ChevronRight size={14} className="shrink-0 text-ink-3" />
              {currentFileName ? (
                <button
                  type="button"
                  onClick={onBackToFolder}
                  title={currentFolder.name}
                  className="max-w-[10rem] truncate text-ink-2 transition-colors hover:text-ink hover:underline"
                >
                  {formatBreadcrumbName(currentFolder.name, 18)}
                </button>
              ) : (
                <span title={currentFolder.name} className="truncate text-ink">
                  {formatBreadcrumbName(currentFolder.name, 30)}
                </span>
              )}
            </>
          )}

          {currentFileName && (
            <>
              <Icons.ChevronRight size={14} className="shrink-0 text-ink-3" />
              <span title={currentFileName} className="min-w-0 truncate text-ink">
                {formatBreadcrumbName(currentFileName, 32)}
              </span>
            </>
          )}
        </nav>

        <div
          className={cn(
            "flex flex-wrap items-center gap-2",
            isClassAIOpen ? "w-full justify-start" : "w-full xl:w-auto xl:justify-end",
          )}
        >
          {!isViewingFile && (
            <SegmentedControl
              aria-label="Chế độ hiển thị"
              size="sm"
              options={[
                { value: "grid", label: <Icons.Grid size={14} /> },
                { value: "list", label: <Icons.List size={14} /> },
              ]}
              value={viewMode}
              onChange={(val) => onViewModeChange(val as "grid" | "list")}
            />
          )}

          <div className="min-w-[10rem] flex-1 sm:max-w-[16rem]">
            <SearchField
              value={searchQuery}
              onChange={onSearch}
              placeholder={
                currentFolder ? "Tìm trong thư mục..." : "Tìm trong lớp học..."
              }
            />
          </div>

          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => setIsCreateFolderModalOpen(true)}
          >
            <Icons.FolderPlus size={16} />
            <span className="max-sm:hidden">Thư mục mới</span>
          </Button>

          {!isViewingFile && onOpenAIChat && (
            <Button type="button" variant="secondary" size="ui" onClick={onOpenAIChat}>
              <Icons.Chat size={16} />
              <span>Hỏi AI</span>
            </Button>
          )}

          <Button
            type="button"
            variant="accent"
            size="ui"
            onClick={() => setIsUploadModalOpen(true)}
          >
            <Icons.Upload size={16} />
            <span>Tải lên</span>
          </Button>
        </div>
      </UICard>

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
