import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Icons, UICard, UICardHeader } from "@/components/lg";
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
      <div className="mx-auto max-w-md py-16">
        <ErrorState
          title="Không thể tải thông tin hồ sơ"
          message={error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
          onRetry={refreshProfile}
        />
      </div>
    );
  }

  return (
    <div className="space-y-app-gap">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onRelationshipChange={updateRelationshipStatusLocal}
      />

      <div className="grid grid-cols-1 items-start gap-app-gap lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProfileInfo
            profile={profile}
            isOwnProfile={isOwnProfile}
            onProfileUpdated={refreshProfile}
          />
        </div>

        <UICard as="section" className="lg:col-span-2">
          <UICardHeader
            title={`Tài liệu đã đăng (${sortedDocuments.length})`}
            caption={
              isOwnProfile
                ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập"
                : `Các tài liệu ${profile.name} đã chia sẻ`
            }
            action={
              <Select
                aria-label="Sắp xếp tài liệu"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                }
                wrapperClassName="w-40 shrink-0"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="downloads">Nhiều lượt tải</option>
              </Select>
            }
          />

          {sortedDocuments.length > 0 ? (
            <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2">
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
              icon={<Icons.Document size={22} />}
              title="Chưa có tài liệu nào được đăng"
              description={
                isOwnProfile
                  ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                  : "Người dùng này chưa chia sẻ tài liệu nào."
              }
            />
          )}
        </UICard>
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
