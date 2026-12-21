import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useActivity } from "@features/activity/hooks/useActivity";
import { useSummary } from "@features/activity/hooks/useSummary.ts";
import { ActivityCard } from "@features/activity/components/ActivityCard";
import { ActivityFormModal } from "@features/activity/components/ActivityFormModal";
import { RegistrationPanel } from "@features/activity/components/RegistrationPanel";
import { SummaryTable } from "@features/activity/components/SummaryTable";
import type { Activity, CreateActivityDTO } from "@features/activity/types";
import { Plus } from "lucide-react";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";


type Tab = "ACTIVITIES" | "SUMMARY";
const Tab = {
    ACTIVITIES: "ACTIVITIES",
    SUMMARY: "SUMMARY",
} as const;

export const ActivityPage: React.FC = () => {
    const { classId } = useParams<{ classId: string }>();
    const cid = Number(classId);

    const [activeTab, setActiveTab] = useState<Tab>("ACTIVITIES");

    // State cho Modal Form (Tạo/Sửa)
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State cho Registration Panel
    const [isRegOpen, setIsRegOpen] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

    //const [members, setMembers] = useState<{ id: string; name: string }[]>([]);

    // Hooks
    const { user } = useAuth();
    const { myRole } = useMembers(classId!, user?.id);
    const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

    const { activities, isLoading: actLoading, error: actError, createActivity, updateActivity, deleteActivity } = useActivity(cid);
    const { summaries, isLoading: sumLoading, error: sumError } = useSummary(cid);

    // Handlers
    const handleOpenCreate = () => {
        setEditingActivity(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (act: Activity) => {
        setEditingActivity(act);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc muốn xóa hoạt động này?")) return;
        await deleteActivity(id);
    };

    const handleFormSubmit = async (dto: CreateActivityDTO) => {
        setIsSubmitting(true);
        let success = false;
        if (editingActivity) {
            success = await updateActivity(editingActivity.id as number, dto);
        } else {
            success = await createActivity(dto);
        }
        setIsSubmitting(false);
        return success;
    };

    const handleViewRegistrations = (act: Activity) => {
        setSelectedActivity(act);
        setIsRegOpen(true);
    };

    return (
        <div className="space-y-6 animate-fade-in relative pb-24">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)]">
                <div className="flex items-center gap-5">
                    <button
                        type="button"
                        onClick={() => setActiveTab("ACTIVITIES")}
                        className={`pb-3 text-[14px] font-medium border-b-2 transition-colors ${
                            activeTab === "ACTIVITIES"
                                ? "border-[var(--accent)] text-[var(--ink-1)]"
                                : "border-transparent text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                        }`}
                    >
                        Danh sách hoạt động
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("SUMMARY")}
                        className={`pb-3 text-[14px] font-medium border-b-2 transition-colors ${
                            activeTab === "SUMMARY"
                                ? "border-[var(--accent)] text-[var(--ink-1)]"
                                : "border-transparent text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                        }`}
                    >
                        Thống kê rèn luyện
                    </button>
                </div>

                {activeTab === "ACTIVITIES" && isAdminOrOwner ? (
                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="btn-ui btn-ui-primary btn-ui-sm mb-2"
                    >
                        <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>Tạo hoạt động</span>
                    </button>
                ) : null}
            </div>

            {/* Error alerts */}
            {((actError && activeTab == Tab.ACTIVITIES) || (sumError && activeTab == Tab.SUMMARY)) && (
                <div className="p-4 bg-ink-red-fill border border-ink-red-border text-ink-red-text rounded-lg text-sm font-medium">
                    {actError || sumError}
                </div>
            )}

            {/* Content: Activities */}
            {activeTab === "ACTIVITIES" && (
                <div className="space-y-4">
                    {actLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2].map(i => <div key={i} className="h-40 skeleton rounded-xl" />)}
                        </div>
                    ) : activities.length === 0 ? (
                        <div className="py-20 text-center space-y-4 bg-surface-2/50 rounded-xl border-2 border-dashed border-rule">
                            <p className="text-4xl text-ink-4">◉</p>
                            <div>
                                <p className="font-serif font-bold text-lg text-ink-1">Chưa có hoạt động nào</p>
                                <p className="text-sm text-ink-3">
                                    {isAdminOrOwner
                                        ? "Tạo hoạt động mới để các thành viên đăng ký."
                                        : "Hiện chưa có hoạt động nào diễn ra."}
                                </p>
                            </div>
                            <button onClick={handleOpenCreate} className="btn btn-warm btn-sm mt-2">
                                + Tạo hoạt động
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {activities.map(act => (
                                <ActivityCard
                                    key={act.id}
                                    activity={act}
                                    myRole={myRole || "CLASS_MEMBER"}
                                    onEdit={handleOpenEdit}
                                    onDelete={handleDelete}
                                    onViewRegistrations={handleViewRegistrations}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Content: Summary */}
            {activeTab === "SUMMARY" && (
                <div className="card p-4 md:p-6 shadow-sm">
                    <SummaryTable
                        summaries={summaries}
                        isLoading={sumLoading}
                    />
                </div>
            )}

            {/* Create action moved into tab bar above for cleaner product layout */}

            {/* Modals */}
            <ActivityFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleFormSubmit}
                editingActivity={editingActivity}
                isSubmitting={isSubmitting}
            />

            <RegistrationPanel
                isOpen={isRegOpen}
                onClose={() => setIsRegOpen(false)}
                activity={selectedActivity}
            />
        </div>
    );
};
