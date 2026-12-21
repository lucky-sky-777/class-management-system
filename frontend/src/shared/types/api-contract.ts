/**
 * Canonical TypeScript API Contract Types — synchronized 1:1 with /openapi/openapi.yaml
 * Do NOT redeclare API envelope or DTO shapes elsewhere; import from here.
 */

export type ClassPrivacy = "PUBLIC" | "PRIVATE";
export type ClassRole = "CLASS_ADMIN" | "CLASS_MEMBER";
export type ClassPermission = "MANAGE_MEMBER" | "MANAGE_DIRECTORY" | "MANAGE_DOCUMENT";
export type ClassMembershipStatus = "JOINED" | "PENDING_REQUEST";
export type DocumentStatus = "UPLOADING" | "UPLOADED" | "ERROR";
export type FriendshipStatusContract = "NONE" | "SELF" | "FRIEND" | "FOLLOWER" | "FOLLOWING";

export interface ApiEnvelope<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  time: string;
}

export interface TokenPairDto {
  access_token: string;
  refresh_token: string;
}

export interface TopicDto {
  id: number;
  name: string;
  slug: string;
}

export interface TagDto {
  id: number;
  name: string;
  slug: string;
}

export interface DocumentDetailContractDto {
  id: number;
  title: string;
  description?: string | null;
  file_name: string;
  view_count: number;
  download_count: number;
  bookmark_count: number;
  is_bookmarked: boolean;
  creator_user_id?: number;
  creator_display_name?: string | null;
  creator_avatar_url?: string | null;
  created_at?: string | null;
  status: DocumentStatus;
}

export interface DocumentMetadataContractDto {
  document_id: number;
  metadata: Record<string, unknown>;
}

export interface DocumentDetailBundleContractDto {
  document: DocumentDetailContractDto;
  metadata: DocumentMetadataContractDto | null;
  tags: TagDto[];
}
