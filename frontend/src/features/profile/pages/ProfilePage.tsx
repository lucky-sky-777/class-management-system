import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";
import { EmptyState, ErrorState, LoadingPanel } from "@shared/components/ui/States";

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
    return <LoadingPanel label="Đang tải hồ sơ…" />;
  }

  if (error || !profile) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <ErrorState
          title="Không thể tải thông tin hồ sơ"
          description={error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
          onRetry={refreshProfile}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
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

        <section className="lg:col-span-2 bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--rule)]">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">
                Tài liệu đã đăng{" "}
                <span className="text-[var(--ink-3)] font-normal tabular-nums ml-1">
                  ({sortedDocuments.length})
                </span>
              </h2>
              <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
                {isOwnProfile
                  ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập."
                  : `Các tài liệu ${profile.name} đã chia sẻ.`}
              </p>
            </div>

            <select
              aria-label="Sắp xếp tài liệu"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest" | "downloads")
              }
              className="h-8 px-3 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-[12px] font-medium outline-none cursor-pointer self-start sm:self-auto"
            >
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
              <option value="downloads">Nhiều lượt tải</option>
            </select>
          </div>

          {sortedDocuments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
              icon={<FolderOpen size={20} />}
              title="Chưa có tài liệu nào"
              description={
                isOwnProfile
                  ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                  : "Người dùng này chưa chia sẻ tài liệu công khai nào."
              }
              className="border-dashed"
            />
          )}
        </section>
      </div>

      {selectedFileId !== null ? (
        <DocumentViewerModal
          isOpen={true}
          onClose={() => setSelectedFileId(null)}
          documentId={selectedFileId}
        />
      ) : null}
    </div>
  );
};
