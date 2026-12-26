import type { ClassPrivacy, ClassRole, ClassStatus } from "@shared/domain/enums";

export type ClassSuggestion = ClassItems | {
    name: string;
    description: string | null;
    request_token: string;
};

export interface ClassItems {
    external_ai_enabled?: boolean;
    my_role?: ClassRole;
    id: number;
    name: string;
    owner_user_id: number;
    owner_avatar_url: string;
    description: string;
    code: string;
    owner_display_name: string;
    avatar_url?: string | null;
    member_count: number | string;
    document_count?: number;
    friend_count?: number;
    match_percent?: number;
    primary_reason?: string;
    reasons?: string[];
    privacy: ClassPrivacy;
    status: ClassStatus;
}

export interface ClassResponse {
  external_ai_enabled?: boolean;
  id: string;
  name: string;       
  description?: string;   
  privacy: ClassPrivacy; 
  owner_username: string;
  avatar_url: string;
  createdAt?: string;
}

export interface ClassIdResponse {
  classId: number;
}

// Interface cho thành viên trong lớp
export interface ClassMember {
  id: number;
  class_id: number;
  class_name: string;
  user_id: number;
  user_display_name: string;
  member_avatar_url: string | null;
  role: ClassRole;
  joined_at?: string;
}

export interface ClassMemberResponse {
  success: boolean;
  message: string;
  data: ClassMember[];
}

export interface JoinClassResult {
  name: string;
  type?: 'REQUESTED' | 'JOINED';
  userJoinStatus?: 'joined' | 'pending';
  status?: 'PENDING_REQUEST' | 'JOINED' | string;
}

export interface RecentGroupDocument {
  id: number;
  title: string;
  authorName: string;
  createdAt: string;
  groupName: string;
  fileExtension: string; // Ví dụ: 'docx', 'pptx', 'png', 'mp4'
}
