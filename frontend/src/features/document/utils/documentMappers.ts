import {
  formatBytes,
  getExtension,
} from "@/features/document/api";
import type { DocumentResponseDto, FileItem } from "@/features/document/types";

export interface FlexibleDocumentDto {
  id: number | string;
  title?: string;
  description?: string;
  file_name?: string;
  fileName?: string;
  name?: string;
  file_extension?: string;
  fileExtension?: string;
  file_size?: number;
  size?: number;
  tags?: Array<string | { name: string }>;
  directoryId?: string | number;
  directory_id?: string | number;
  is_bookmarked?: boolean;
  isLiked?: boolean;
  isBookmarked?: boolean;
  creator_display_name?: string;
  uploader?: string;
  creator_avatar_url?: string;
  created_at?: string;
  createdAt?: string;
  view_count?: number;
  download_count?: number;
  bookmark_count?: number;
  likes?: number;
  document_id?: number | string;
  documentId?: number | string;
}

export const mapDtoToFileItem = (
  dto: DocumentResponseDto | FileItem | FlexibleDocumentDto,
  fallbackDirId?: string | number,
  bookmarkedSet: Set<string> = new Set(),
): FileItem => {
  const flexible = dto as FlexibleDocumentDto;
  const fileName = flexible.file_name || flexible.fileName || flexible.name || "";
  const displayTitle = flexible.title || fileName || "Tài liệu không tên";

  const rawExt = flexible.file_extension || flexible.fileExtension;
  const resolvedExt = (rawExt || getExtension(fileName || displayTitle))
    .replace(".", "")
    .toLowerCase();

  const rawSize = flexible.file_size ?? flexible.size;
  const formattedSize =
    rawSize !== undefined && rawSize !== null ? formatBytes(rawSize) : "--";

  let parsedTags: string[] = [];
  if (Array.isArray(flexible.tags)) {
    parsedTags = flexible.tags.map((t) =>
      typeof t === "string" ? t : t.name,
    );
  }

  const extractedDirectoryId =
    flexible.directoryId ?? flexible.directory_id ?? fallbackDirId;

  const isItemLiked = Boolean(
    flexible.is_bookmarked ??
      flexible.isLiked ??
      flexible.isBookmarked ??
      bookmarkedSet.has(String(flexible.id)),
  );

  return {
    id: flexible.id,
    name: displayTitle,
    size: formattedSize,
    directoryId: extractedDirectoryId,
    uploader: flexible.creator_display_name || flexible.uploader || "Người dùng",
    uploaderAvatar: flexible.creator_avatar_url,
    uploadDate: flexible.created_at || flexible.createdAt || "Vừa xong",
    fileExtension: resolvedExt,
    views: Number(flexible.view_count ?? 0),
    downloads: Number(flexible.download_count ?? 0),
    likes: Number(flexible.bookmark_count ?? flexible.likes ?? 0),
    isLiked: isItemLiked,
    description: flexible.description || "",
    tags: parsedTags,
    rawMetadata: {
      file_name: fileName,
      file_size: rawSize,
      directory_id: extractedDirectoryId,
    },
  };
};

export const fetchUserBookmarkedIds = async (): Promise<Set<string>> => {
  return new Set();
};
