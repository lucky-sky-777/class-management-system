import { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { Icons, SegmentedControl } from "@/components/lg";
import { useAuth } from "@/features/auth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { ProfileDocumentCard } from "@/features/profile/components/ProfileDocumentCard";
import {
  Badge,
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
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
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

  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:sticky lg:top-18 lg:col-span-4">
        <ProfileHeader
          profile={profile}
          isOwnProfile={isOwnProfile}
          onRelationshipChange={updateRelationshipStatusLocal}
        />

        <ProfileInfo
          profile={profile}
          isOwnProfile={isOwnProfile}
          onProfileUpdated={refreshProfile}
        />

        {isOwnProfile && (
          <div className="rounded-ui-card border border-hairline bg-surface p-2">
            <Link to="/change-password" className="ws-nav-item justify-between">
              <span className="flex items-center gap-2.5">
                <Icons.Key size={16} className="text-ink-3" />
                <span>Bảo mật & Đổi mật khẩu</span>
              </span>
              <Icons.ChevronRight size={15} className="text-ink-3" />
            </Link>
          </div>
        )}
      </div>

      <section className="overflow-hidden rounded-ui-card border border-hairline bg-surface lg:col-span-8">
        <div className="flex flex-col justify-between gap-3 border-b border-hairline px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="min-w-0">
            <h2 className="text-ui-title-3 text-ink">
              Tài liệu đã đăng ({sortedDocuments.length})
            </h2>
            <p className="text-ui-callout text-ink-2">
              {isOwnProfile
                ? "Các tài liệu bạn đã chia sẻ trong nhóm học tập."
                : `Các tài liệu ${profile.name} đã chia sẻ.`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Select
              aria-label="Sắp xếp tài liệu"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest" | "downloads")
              }
              wrapperClassName="w-36"
            >
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
              <option value="downloads">Nhiều lượt tải</option>
            </Select>

            <SegmentedControl
              aria-label="Chế độ hiển thị"
              size="sm"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: "list", label: <Icons.List size={16} /> },
                { value: "grid", label: <Icons.Grid size={16} /> },
              ]}
            />
          </div>
        </div>

        {sortedDocuments.length === 0 ? (
          <EmptyState
            icon={<Icons.Document size={22} />}
            title="Chưa có tài liệu nào được đăng"
            description={
              isOwnProfile
                ? "Hãy tải tài liệu lên các nhóm học tập để chia sẻ cùng mọi người."
                : "Người dùng này chưa chia sẻ tài liệu nào."
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
            {sortedDocuments.map((doc) => (
              <ProfileDocumentCard
                key={doc.id}
                doc={doc}
                onClick={() => setSelectedFileId(doc.id)}
              />
            ))}
          </div>
        ) : (
          <div className="lg-table__scroll">
            <table className="lg-table">
              <thead>
                <tr>
                  <th scope="col">Tên tài liệu</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Định dạng
                  </th>
                  <th scope="col" data-align="end" className="hidden md:table-cell">
                    Lượt xem
                  </th>
                  <th scope="col" data-align="end">
                    Lượt tải
                  </th>
                  <th scope="col" data-align="end" className="hidden sm:table-cell">
                    Lưu
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedDocuments.map((doc) => {
                  const ext = (doc.extension || "file").toUpperCase();
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => setSelectedFileId(doc.id)}
                      className="cursor-pointer transition-colors duration-fast hover:bg-surface-2"
                    >
                      <td className="max-w-xs py-3 whitespace-normal">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFileId(doc.id);
                          }}
                          className="text-left"
                        >
                          <span className="block truncate text-ui-headline text-ink hover:text-accent-strong">
                            {doc.name}
                          </span>
                          {doc.description && (
                            <span className="mt-0.5 line-clamp-1 block text-ui-caption text-ink-2">
                              {doc.description}
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="hidden sm:table-cell">
                        <Badge variant="neutral">{ext}</Badge>
                      </td>
                      <td
                        data-align="end"
                        className="hidden tabular-nums text-ui-callout text-ink-2 md:table-cell"
                      >
                        {fmt.format(doc.views)}
                      </td>
                      <td
                        data-align="end"
                        className="tabular-nums text-ui-callout text-ink-2"
                      >
                        {fmt.format(doc.downloads)}
                      </td>
                      <td
                        data-align="end"
                        className="hidden tabular-nums text-ui-callout text-ink-2 sm:table-cell"
                      >
                        {fmt.format(doc.likes)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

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
