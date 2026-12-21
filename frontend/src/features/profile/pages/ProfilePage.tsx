import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { FileText, ArrowUpDown, AlertTriangle } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { LoadingView } from "@shared/components/ui/Skeleton";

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
    const getTime = (doc: { createdAt?: string | null; id: number }) => {
      if (doc.createdAt) {
        const ts = new Date(doc.createdAt).getTime();
        if (!Number.isNaN(ts)) return ts;
      }
      return Number(doc.id);
    };
    return sortBy === "oldest"
      ? list.sort((a, b) => getTime(a) - getTime(b))
      : list.sort((a, b) => getTime(b) - getTime(a));
  }, [documents, sortBy]);

  if (isProfileLoading) {
    return <LoadingView label="Đang tải hồ sơ…" />;
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <EmptyState
          icon={<AlertTriangle size={20} strokeWidth={1.75} className="text-[var(--red-text)]" />}
          title="Không thể tải thông tin hồ sơ"
          description={error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
          action={
            <button
              type="button"
              onClick={refreshProfile}
              className="btn-ui btn-ui-primary btn-ui-sm"
            >
              Thử lại
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-in">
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

        <section className="lg:col-span-2 surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
                Tài liệu đã đăng
              </h2>
              <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                {sortedDocuments.length}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 self-start sm:self-auto">
              <ArrowUpDown size={14} className="text-[var(--ink-3)]" aria-hidden="true" />
              <label htmlFor="profile-doc-sort" className="sr-only">
                Sắp xếp tài liệu
              </label>
              <select
                id="profile-doc-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                }
                className="h-8 px-2.5 rounded-[8px] border border-[var(--rule-md)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-1)] focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="downloads">Nhiều lượt tải</option>
              </select>
            </div>
          </div>

          {sortedDocuments.length > 0 ? (
            <div className="divide-y divide-[var(--rule)]">
              {sortedDocuments.map((doc) => (
                <ProfileDocumentCard
                  key={doc.id}
                  doc={doc}
                  onClick={() => setSelectedFileId(doc.id)}
                />
              ))}
            </div>
          ) : (
            <div className="p-8">
              <EmptyState
                icon={<FileText size={20} strokeWidth={1.75} />}
                title="Chưa có tài liệu nào"
                description={
                  isOwnProfile
                    ? "Tải tài liệu lên các nhóm học tập để chia sẻ cùng bạn học."
                    : "Người dùng này chưa chia sẻ tài liệu công khai nào."
                }
                className="border-none bg-transparent py-8"
              />
            </div>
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
