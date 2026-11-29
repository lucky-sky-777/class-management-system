import React from "react";
import { BookOpen, Calendar, Edit2, GraduationCap, Mail, Phone, Sparkles, User } from "lucide-react";
import type { UserProfile } from "../types";

interface ProfileInfoProps {
    profile: UserProfile;
    isOwnProfile: boolean;
    onEditClick: () => void;
}

export const ProfileInfo: React.FC<ProfileInfoProps> = ({
    profile,
    isOwnProfile,
    onEditClick,
}) => {
    const joinedDateText = profile.joinedAt
        ? new Date(profile.joinedAt).toLocaleDateString("vi-VN")
        : "Chưa cập nhật";

    return (
        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] p-5 shadow-[var(--shadow-sm)] h-fit">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-[var(--ink-1)]">Thông tin hồ sơ</h2>
                {isOwnProfile && (
                    <button
                        type="button"
                        onClick={onEditClick}
                        title="Chỉnh sửa hồ sơ"
                        className="text-[var(--ink-3)] hover:text-[var(--primary)] border border-[var(--rule)] p-1.5 rounded-md transition-colors"
                    >
                        <Edit2 size={16} />
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-5 text-sm">
                <div>
                    <h3 className="text-xs font-bold text-[var(--ink-3)] uppercase tracking-wider mb-3">
                        Học vấn & Liên hệ
                    </h3>
                    <div className="flex flex-col gap-2.5 text-[var(--ink-2)]">
                        <div className="flex items-center gap-3">
                            <User size={16} className="shrink-0 text-[var(--ink-3)]" />
                            <span>@{profile.username}</span>
                        </div>
                        {profile.school && (
                            <div className="flex items-center gap-3">
                                <GraduationCap size={16} className="shrink-0 text-[var(--ink-3)]" />
                                <span>{profile.school}</span>
                            </div>
                        )}
                        {profile.major && (
                            <div className="flex items-center gap-3">
                                <BookOpen size={16} className="shrink-0 text-[var(--ink-3)]" />
                                <span>{profile.major}</span>
                            </div>
                        )}
                        {profile.email && (
                            <div className="flex items-center gap-3">
                                <Mail size={16} className="shrink-0 text-[var(--ink-3)]" />
                                <span className="truncate">{profile.email}</span>
                            </div>
                        )}
                        {profile.phone && (
                            <div className="flex items-center gap-3">
                                <Phone size={16} className="shrink-0 text-[var(--ink-3)]" />
                                <span>{profile.phone}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-3">
                            <Calendar size={16} className="shrink-0 text-[var(--ink-3)]" />
                            <span>Tham gia: {joinedDateText}</span>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-bold text-[var(--ink-3)] uppercase tracking-wider mb-3">
                        Chủ đề quan tâm
                    </h3>
                    {profile.topics.length === 0 ? (
                        <p className="text-xs text-[var(--ink-3)] italic">
                            Chưa thiết lập chủ đề quan tâm.
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {profile.topics.map((topic) => (
                                <span
                                    key={topic.id}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--primary-fill)] text-[var(--primary-text)] border border-[var(--primary-border)]"
                                >
                                    <Sparkles size={11} />
                                    <span>{topic.name}</span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
