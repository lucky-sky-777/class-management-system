import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { EditProfileModal } from "@/features/profile/components/EditProfileModal";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";
import {
  Card,
  CardBody,
  CardHeader,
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
  const [isEditOpen, setIsEditOpen] = useState(false);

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
    <div className="space-y-6">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onEditClick={() => setIsEditOpen(true)}
        onRelationshipChange={updateRelationshipStatusLocal}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ProfileInfo
            profile={profile}
            isOwnProfile={isOwnProfile}
            onEditClick={() => setIsEditOpen(true)}
          />
        </div>

        <Card as="section" className="lg:col-span-8">
          <CardHeader className="flex-col items-stretch sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Tài liệu đã đăng ({sortedDocuments.length})
              </h2>
              <p className="mt-0.5 text-xs text-ink-2">
                {isOwnProfile
                  ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập"
                  : `Các tài liệu ${profile.name} đã chia sẻ`}
              </p>
            </div>
            <Select
              aria-label="Sắp xếp tài liệu"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest" | "downloads")
              }
              wrapperClassName="w-full sm:w-44 shrink-0"
            >
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
              <option value="downloads">Nhiều lượt tải</option>
            </Select>
          </CardHeader>

          <CardBody>
            {sortedDocuments.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                icon={<Icons.Document size={20} />}
                title="Chưa có tài liệu nào được đăng"
                description={
                  isOwnProfile
                    ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                    : "Người dùng này chưa chia sẻ tài liệu nào."
                }
              />
            )}
          </CardBody>
        </Card>
      </div>

      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          profile={profile}
          onSaved={refreshProfile}
        />
      )}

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
