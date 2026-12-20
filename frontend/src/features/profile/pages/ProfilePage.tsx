import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Button,
  EmptyState,
  Icons,
  Select,
  Skeleton,
  UICard,
  UICardHeader,
} from "@/components/lg";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";

export const ProfilePage = () => {
  const { userId: routeUserId } = useParams<{ userId?: string }>();
  const { user: currentUser } = useAuth();

  const targetUserId = routeUserId ? Number(routeUserId) : Number(currentUser?.id);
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

  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "downloads">("newest");
  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);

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
      <div className="flex flex-col gap-app-gap">
        <UICard padded={false} className="overflow-hidden">
          <Skeleton className="h-36 w-full rounded-none" />
          <div className="flex items-center gap-4 p-card-ui">
            <Skeleton className="size-20 rounded-pill" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
        </UICard>
        <div className="grid grid-cols-1 gap-app-gap lg:grid-cols-3">
          <UICard className="flex flex-col gap-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </UICard>
          <UICard className="lg:col-span-2 flex flex-col gap-3">
            <Skeleton className="h-5 w-1/3" />
            <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2">
              <Skeleton className="h-32 w-full rounded-ui-card" />
              <Skeleton className="h-32 w-full rounded-ui-card" />
            </div>
          </UICard>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <UICard className="mx-auto my-8 max-w-md">
        <EmptyState
          icon={<Icons.Warning size={22} />}
          title="Không thể tải thông tin hồ sơ"
          body={error || "Hồ sơ người dùng không tồn tại hoặc đã bị ẩn."}
          action={
            refreshProfile ? (
              <Button type="button" variant="secondary" size="ui" onClick={refreshProfile}>
                Thử lại
              </Button>
            ) : undefined
          }
        />
      </UICard>
    );
  }

  return (
    <div className="flex flex-col gap-app-gap">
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

        <UICard className="lg:col-span-2">
          <UICardHeader
            title={`Tài liệu đã đăng (${sortedDocuments.length})`}
            caption={
              isOwnProfile
                ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập"
                : `Các tài liệu ${profile.name} đã chia sẻ`
            }
            action={
              <div className="w-40 shrink-0">
                <Select
                  aria-label="Sắp xếp tài liệu"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                  }
                >
                  <option value="newest">Mới nhất</option>
                  <option value="oldest">Cũ nhất</option>
                  <option value="downloads">Nhiều lượt tải</option>
                </Select>
              </div>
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
              body={
                isOwnProfile
                  ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                  : "Người dùng này chưa chia sẻ tài liệu công khai nào."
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
