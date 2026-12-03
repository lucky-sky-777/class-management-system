import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useActivity } from "@features/activity/hooks/useActivity";
import { useSummary } from "@features/activity/hooks/useSummary.ts";
import { ActivityCard } from "@features/activity/components/ActivityCard";
import { ActivityFormModal } from "@features/activity/components/ActivityFormModal";
import { RegistrationPanel } from "@features/activity/components/RegistrationPanel";
import { SummaryTable } from "@features/activity/components/SummaryTable";
import type { Activity, CreateActivityDTO } from "@features/activity/types";
import { Plus, CalendarCheck } from "lucide-react";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import { Button } from "@shared/components/Button";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";

type Tab = "ACTIVITIES" | "SUMMARY";
const Tab = {
  ACTIVITIES: "ACTIVITIES",
  SUMMARY: "SUMMARY",
} as const;

export const ActivityPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const cid = Number(classId);

  const [activeTab, setActiveTab] = useState<Tab>("ACTIVITIES");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegOpen, setIsRegOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const { user } = useAuth();
  const { myRole } = useMembers(classId!, user?.id);
  const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const {
    activities,
    isLoading: actLoading,
    error: actError,
    createActivity,
    updateActivity,
    deleteActivity,
  } = useActivity(cid);
  const { summaries, isLoading: sumLoading, error: sumError } = useSummary(cid);

  const handleOpenCreate = () => {
    setEditingActivity(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (act: Activity) => {
    setEditingActivity(act);
    setIsFormOpen(true);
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
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-12">
      {/* Header + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--rule)] pb-3">
        <div
          role="tablist"
          aria-label="Mục hoạt động lớp"
          className="flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ACTIVITIES"}
            onClick={() => setActiveTab("ACTIVITIES")}
            className={`px-3.5 py-2 text-sm font-semibold rounded-[var(--r-md)] transition-colors ${
              activeTab === "ACTIVITIES"
                ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
            }`}
          >
            Danh sách hoạt động
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "SUMMARY"}
            onClick={() => setActiveTab("SUMMARY")}
            className={`px-3.5 py-2 text-sm font-semibold rounded-[var(--r-md)] transition-colors ${
              activeTab === "SUMMARY"
                ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
            }`}
          >
            Thống kê rèn luyện
          </button>
        </div>

        {activeTab === "ACTIVITIES" && isAdminOrOwner && (
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreate}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Tạo hoạt động
          </Button>
        )}
      </div>

      {((actError && activeTab === Tab.ACTIVITIES) ||
        (sumError && activeTab === Tab.SUMMARY)) && (
        <div role="alert" className="alert alert-danger">
          {actError || sumError}
        </div>
      )}

      {activeTab === "ACTIVITIES" && (
        <div className="space-y-4">
          {actLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-44 skeleton rounded-[var(--r-xl)]" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="w-5 h-5" />}
              title="Chưa có hoạt động nào"
              description={
                isAdminOrOwner
                  ? "Tạo hoạt động mới để các thành viên lớp có thể đăng ký tham gia."
                  : "Hiện chưa có hoạt động nào diễn ra trong lớp."
              }
              action={
                isAdminOrOwner ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleOpenCreate}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Tạo hoạt động
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activities.map((act) => (
                <ActivityCard
                  key={act.id}
                  activity={act}
                  myRole={myRole || "CLASS_MEMBER"}
                  onEdit={handleOpenEdit}
                  onDelete={(id) => setConfirmDeleteId(id)}
                  onViewRegistrations={handleViewRegistrations}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "SUMMARY" && (
        <div className="card">
          <SummaryTable summaries={summaries} isLoading={sumLoading} />
        </div>
      )}

      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId !== null) {
            await deleteActivity(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
        title="Xóa hoạt động"
        description="Bạn có chắc chắn muốn xóa hoạt động này không? Tất cả đăng ký liên quan sẽ bị xóa."
        confirmText="Xóa hoạt động"
        variant="danger"
      />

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
