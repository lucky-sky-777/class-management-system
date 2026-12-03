import { useState, useMemo } from "react";
import { FileText, ChevronDown } from "lucide-react";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import type { FileItem } from "@/features/document/types";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { EmptyState } from "@shared/components/ui/EmptyState";

type SortOrder = "newest" | "oldest" | "name";

export const ProfilePage = () => {
  const { profile, documents, isLoading: isProfileLoading } = useProfile();
  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(
    null,
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const sortedDocuments = useMemo(() => {
    const list = [...documents];
    if (sortOrder === "oldest") {
      return list.reverse();
    }
    if (sortOrder === "name") {
      return list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    }
    return list;
  }, [documents, sortOrder]);

  const selectedDoc = useMemo(
    () =>
      documents.find((d) => String(d.id) === String(selectedFileId)) ?? null,
    [documents, selectedFileId],
  );

  if (isProfileLoading || !profile) {
    return <PageLoader label="Đang tải hồ sơ…" />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fade-in">
      <ProfileHeader profile={profile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <ProfileInfo profile={profile} />
        </div>

        <div className="lg:col-span-2 min-w-0">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h2 className="text-lg font-serif font-semibold text-[var(--ink-1)]">
              Tài liệu đã đăng
            </h2>

            <div className="flex items-center gap-2 text-sm text-[var(--ink-2)]">
              <label htmlFor="profile-doc-sort" className="text-xs font-medium">
                Sắp xếp:
              </label>
              <div className="input-field h-8 px-2.5 relative">
                <select
                  id="profile-doc-sort"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  className="appearance-none cursor-pointer text-xs font-medium pr-5 py-1"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="oldest">Cũ nhất</option>
                  <option value="name">Tên A–Z</option>
                </select>
                <ChevronDown
                  size={14}
                  className="text-[var(--ink-3)] pointer-events-none shrink-0"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {sortedDocuments.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="Chưa có tài liệu nào được đăng"
              description="Tài liệu bạn tải lên trong các lớp học sẽ xuất hiện tại đây."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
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
          )}
        </div>
      </div>

      <DocumentViewerModal
        isOpen={selectedFileId !== null}
        onClose={() => setSelectedFileId(null)}
        documentId={selectedFileId}
        initialFile={
          selectedDoc
            ? {
                id: selectedDoc.id,
                name: selectedDoc.name,
                size: selectedDoc.size,
                fileExtension: selectedDoc.extension,
                uploader: `Nhóm: ${selectedDoc.groupName}`,
              }
            : null
        }
      />
    </div>
  );
};
