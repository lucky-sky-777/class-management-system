export interface SearchDocument {
  id: number | string;
  title: string;
  category: string;
  chunkText?: string;
  author: string;
  authorId?: number;
  date: string;
  downloads: string | number;
  fileExtension: string;
}

export interface DocumentResponseDto {
  id: number;
  title?: string;
  description?: string;
  file_name?: string;
  chunk_text?: string;
  view_count?: number;
  download_count?: number;
  bookmark_count?: number;
  is_bookmarked?: boolean;
  creator_user_id?: number;
  creator_display_name?: string;
  creator_avatar_url?: string;
  created_at?: string;
  status?: string;
}

export interface SearchParams {
  q: string;
  classId?: number;
  directoryId?: number;
  documentId?: number;
  limit?: number;
  minSimilarity?: number;
}

export interface SearchHistoryItem {
  id: number;
  search_query: string;
  searched_at: string;
}
