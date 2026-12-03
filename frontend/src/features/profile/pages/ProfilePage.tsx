// src/features/profile/pages/ProfilePage.tsx
import { useState, useMemo } from "react";
import { Loader2, FolderKanban, ArrowUpDown } from "lucide-react";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import type { FileItem } from "@/features/document/types";

export const ProfilePage = () => {
  const { profile, documents, isLoading: isProfileLoading } = useProfile();
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");

    const targetUserId = routeUserId ? Number(routeUserId) : Number(currentUser?.id);
    const isOwnProfile = !routeUserId || String(routeUserId) === String(currentUser?.id);

    const {
        profile,
        documents,
        isLoading: isProfileLoading,
        error,
        refreshProfile,
        updateRelationshipStatusLocal,
    } = useProfile(targetUserId);

  const sortedDocuments = useMemo(() => {
    const list = [...(documents || [])];
    if (sortBy === "oldest") return list.reverse();
    if (sortBy === "name") {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [documents, sortBy]);

  if (isProfileLoading || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-in fade-in duration-300 flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]"></div>
          <p className="text-[var(--ink-2)] text-sm font-medium">
            Đang tải hồ sơ...
          </p>
        </div>
      </div>
    );
  }

    const sortedDocuments = useMemo(() => {
        const list = [...documents];
        if (sortBy === "downloads") {
            return list.sort((a, b) => b.downloads - a.downloads);
        }
        if (sortBy === "oldest") {
            return list.sort((a, b) => a.id - b.id);
        }
        return list.sort((a, b) => b.id - a.id);
    }, [documents, sortBy]);

    if (isProfileLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]" />
                <p className="text-[var(--ink-2)] text-sm font-medium">Đang tải hồ sơ...</p>
            </div>
        );
    }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8 relative">
      <ProfileHeader profile={profile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Cột trái: Thông tin hồ sơ */}
        <div className="lg:col-span-1">
          <ProfileInfo profile={profile} />
        </div>

        {/* Cột phải: Danh sách tài liệu đã đăng */}
        <div className="lg:col-span-2 bg-[var(--bg-surface)] rounded-3xl border border-[var(--ink-1)]/15 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--ink-1)]/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--ink-1)]/10 flex items-center justify-center">
                <FolderKanban size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-[var(--ink-1)] tracking-tight">
                    Tài liệu đã đăng
                  </h2>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[var(--ink-1)] text-[var(--bg-surface)]">
                    {sortedDocuments.length}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-3)] mt-0.5">
                  Các tài liệu bạn đã chia sẻ trong nhóm học tập
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <ArrowUpDown size={14} className="text-[var(--ink-3)]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="!bg-[var(--bg-surface-2)] !text-[var(--ink-1)] border border-[var(--ink-1)]/15 focus:border-[var(--primary)] rounded-xl px-3 py-2 text-xs font-bold outline-none cursor-pointer transition-all [color-scheme:light_dark]"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="name">Tên A - Z</option>
              </select>
            </div>

          {sortedDocuments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sortedDocuments.map((doc) => {
                const mappedFile: FileItem = {
                  id: doc.id,
                  name: doc.name,
                  size: doc.size,
                  fileExtension: doc.extension,
                  uploader: `Nhóm: ${doc.groupName}`,
                };

                return (
                  <FilePreviewCard
                    key={mappedFile.id}
                    file={mappedFile}
                    onClick={() => handleOpenFile(mappedFile.id)}
                  />
                );
              })}
            </div>
          ) : (
            <div className="py-14 px-6 rounded-2xl border-2 border-dashed border-[var(--ink-1)]/15 bg-[var(--bg-surface-2)]/40 text-center">
              <p className="text-sm font-extrabold text-[var(--ink-1)]">
                Chưa có tài liệu nào được đăng
              </p>
              <p className="text-xs text-[var(--ink-2)] mt-1">
                Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Loading khi mở chi tiết tệp */}
      {isFileDetailLoading && selectedFileId && (
        <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex justify-center items-center">
          <Loader2 className="animate-spin text-white" size={40} />
        </div>
    );
};
