import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import { useAuth } from "@features/auth";
import { MutualFriendsModal } from "@features/friend";
import { FilePreviewCard } from "@features/document/components/FilePreviewCard";
import { DocumentViewerModal } from "@features/document/components/DocumentViewerModal";
import type { FileItem } from "@features/document/types";
import { useProfile } from "../hooks/useProfile";
import { ProfileHeader } from "../components/ProfileHeader";
import { ProfileInfo } from "../components/ProfileInfo";
import { EditProfileModal } from "../components/EditProfileModal";

export const ProfilePage = () => {
    const { userId: routeUserId } = useParams<{ userId?: string }>();
    const { user: currentUser } = useAuth();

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

    const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
    const [sortBy, setSortBy] = useState<"newest" | "oldest" | "downloads">("newest");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isMutualOpen, setIsMutualOpen] = useState(false);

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

    if (error || !profile) {
        return (
            <div className="max-w-3xl mx-auto p-8 text-center space-y-2">
                <h2 className="text-xl font-bold text-[var(--ink-1)]">Không tìm thấy hồ sơ</h2>
                <p className="text-sm text-[var(--ink-2)]">
                    {error || "Người dùng không tồn tại hoặc bạn chưa đăng nhập."}
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 relative">
            <ProfileHeader
                profile={profile}
                isOwnProfile={isOwnProfile}
                onEditClick={() => setIsEditOpen(true)}
                onRelationshipChange={updateRelationshipStatusLocal}
                onOpenMutualFriends={() => setIsMutualOpen(true)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <ProfileInfo
                        profile={profile}
                        isOwnProfile={isOwnProfile}
                        onEditClick={() => setIsEditOpen(true)}
                    />
                </div>

                <div className="lg:col-span-2">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-[var(--ink-1)]">
                            Tài liệu đã đăng ({sortedDocuments.length})
                        </h2>
                        <div className="flex items-center gap-2 text-sm text-[var(--ink-2)]">
                            <span>Sắp xếp:</span>
                            <select
                                value={sortBy}
                                onChange={(e) =>
                                    setSortBy(e.target.value as "newest" | "oldest" | "downloads")
                                }
                                className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-md px-2 py-1 outline-none text-[var(--ink-1)]"
                            >
                                <option value="newest">Mới nhất</option>
                                <option value="oldest">Cũ nhất</option>
                                <option value="downloads">Nhiều lượt tải</option>
                            </select>
                        </div>
                    </div>

                    {sortedDocuments.length === 0 ? (
                        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl py-12 px-6 text-center space-y-2">
                            <FileText size={28} className="mx-auto text-[var(--ink-3)]" />
                            <p className="text-sm text-[var(--ink-2)]">
                                Chưa có tài liệu công khai hoặc chia sẻ nào.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {sortedDocuments.map((doc) => {
                                const mappedFile: FileItem = {
                                    id: doc.id,
                                    name: doc.name,
                                    size: "--",
                                    fileExtension: doc.extension,
                                    uploader: profile.name,
                                    uploaderId: profile.id,
                                    downloads: doc.downloads,
                                    views: doc.views,
                                    likes: doc.likes,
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
            />

            {isOwnProfile && (
                <EditProfileModal
                    isOpen={isEditOpen}
                    onClose={() => setIsEditOpen(false)}
                    profile={profile}
                    onSaved={refreshProfile}
                />
            )}

            {!isOwnProfile && (
                <MutualFriendsModal
                    isOpen={isMutualOpen}
                    onClose={() => setIsMutualOpen(false)}
                    targetUserId={profile.id}
                    targetUserName={profile.name}
                />
            )}
        </div>
    );
};
