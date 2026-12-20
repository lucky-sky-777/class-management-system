import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FolderKanban, ArrowUpDown, FileText } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Select,
} from "@shared/components/ui";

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
    return <LoadingState size="lg" label="Đang tải hồ sơ…" />;
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <ErrorState
          title="Không thể tải thông tin hồ sơ"
          message={error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
          onRetry={refreshProfile}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-20">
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

        <section
          aria-labelledby="profile-docs-heading"
          className="lg:col-span-2 rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-[var(--r-md)] bg-[var(--primary-fill)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <FolderKanban size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    id="profile-docs-heading"
                    className="text-base font-bold text-[var(--ink-1)] tracking-tight truncate"
                  >
                    Tài liệu đã đăng
                  </h2>
                  <span className="tabular-nums text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] shrink-0">
                    {sortedDocuments.length}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-3)] mt-0.5 truncate">
                  {isOwnProfile
                    ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập"
                    : `Các tài liệu ${profile.name} đã chia sẻ`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <ArrowUpDown
                size={14}
                className="text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <Select
                aria-label="Sắp xếp tài liệu"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                }
                wrapperClassName="w-40"
                className="py-1.5 text-xs font-semibold"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="downloads">Nhiều lượt tải</option>
              </Select>
            </div>
          </div>

          {sortedDocuments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sortedDocuments.map((doc) => (
                <ProfileDocumentCard
                  key={doc.id}
                  doc={doc}
                  onClick={() => setSelectedFileId(doc.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileText size={20} />}
              title="Chưa có tài liệu nào được đăng"
              description={
                isOwnProfile
                  ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                  : "Người dùng này chưa chia sẻ tài liệu nào."
              }
              className="border-0 py-10"
            />
          )}
        </section>
      </div>

      {selectedFileId !== null && (
        <DocumentViewerModal
          isOpen={true}
          onClose={() => setSelectedFileId(null)}
          documentId={selectedFileId}
        />
      )}
    </div>
  );
};
