// src/features/profile/pages/ProfilePage.tsx
import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FolderKanban, ArrowUpDown, AlertTriangle } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import type { FileItem } from "@/features/document/types";

export const ProfilePage = () => {
  const { userId: routeUserId } = useParams<{ userId?: string }>();
  const { user: currentUser } = useAuth();

  const targetUserId = routeUserId
    ? Number(routeUserId)
    : Number(currentUser?.id);
  const isOwnProfile =
    !routeUserId || String(routeUserId) === String(currentUser?.id);

  const {
    profile,
    documents,
    isLoading: isProfileLoading,
    error,
    refreshProfile,
    updateRelationshipStatusLocal,
  } = useProfile(targetUserId);

  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "downloads">(
    "newest",
  );
  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(
    null,
  );

  const {
    fileDetail,
    isLoading: isFileDetailLoading,
    handleToggleLike,
    handleDownload,
  } = useDocumentDetail(selectedFileId);

  const sortedDocuments = useMemo(() => {
    const list = [...(documents || [])];
    if (sortBy === "downloads") {
      return list.sort((a, b) => b.downloads - a.downloads);
    }
    if (sortBy === "oldest") {
      return list.sort((a, b) => Number(a.id) - Number(b.id));
    }
    return list.sort((a, b) => Number(b.id) - Number(a.id));
  }, [documents, sortBy]);

  if (isProfileLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]" />
        <p className="text-[var(--ink-2)] text-sm font-medium">
          Đang tải hồ sơ...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--ink-1)]/15 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[var(--red-fill)] text-[var(--red-text)] border border-[var(--ink-1)]/15 flex items-center justify-center mx-auto">
          <AlertTriangle size={22} />
        </div>
        <h3 className="text-base font-extrabold text-[var(--ink-1)]">
          Không thể tải thông tin hồ sơ
        </h3>
        <p className="text-xs text-[var(--ink-2)]">
          {error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
        </p>
        {refreshProfile && (
          <button
            type="button"
            onClick={refreshProfile}
            className="mt-2 px-4 py-2 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-xl transition-all"
          >
            Thử lại
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8 relative">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onRelationshipChange={updateRelationshipStatusLocal}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <ProfileInfo
            profile={profile}
            isOwnProfile={isOwnProfile}
            onProfileUpdated={refreshProfile}
          />
        </div>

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
                  {isOwnProfile
                    ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập"
                    : `Các tài liệu ${profile.name} đã chia sẻ`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <ArrowUpDown size={14} className="text-[var(--ink-3)]" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                }
                className="!bg-[var(--bg-surface-2)] !text-[var(--ink-1)] border border-[var(--ink-1)]/15 focus:border-[var(--primary)] rounded-xl px-3 py-2 text-xs font-bold outline-none cursor-pointer transition-all [color-scheme:light_dark]"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="downloads">Nhiều lượt tải</option>
              </select>
            </div>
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
                    onClick={() => setSelectedFileId(mappedFile.id)}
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
                {isOwnProfile
                  ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                  : "Người dùng này chưa chia sẻ tài liệu công khai nào."}
              </p>
            </div>
          )}
        </div>
      </div>

      {isFileDetailLoading && selectedFileId && (
        <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex justify-center items-center">
          <div className="animate-spin rounded-full h-11 w-11 border-b-2 border-[var(--warm-400)]" />
        </div>
      )}

      {fileDetail && !isFileDetailLoading && (
        <DocumentViewerModal
          isOpen={selectedFileId !== null}
          onClose={() => setSelectedFileId(null)}
          file={fileDetail}
          onDownload={handleDownload}
          onToggleLike={handleToggleLike}
        />
      )}
    </div>
  );
};
