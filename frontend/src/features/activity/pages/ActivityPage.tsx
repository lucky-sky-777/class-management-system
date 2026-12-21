import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, CalendarCheck } from "lucide-react";
import { useActivity } from "@features/activity/hooks/useActivity";
import { useSummary } from "@features/activity/hooks/useSummary";
import { ActivityCard } from "@features/activity/components/ActivityCard";
import { ActivityFormModal } from "@features/activity/components/ActivityFormModal";
import { RegistrationPanel } from "@features/activity/components/RegistrationPanel";
import { SummaryTable } from "@features/activity/components/SummaryTable";
import type { Activity, CreateActivityDTO } from "@features/activity/types";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import { Button } from "@shared/components/ui/Button";
import { SegmentedTabs } from "@shared/components/ui/Tabs";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, SkeletonLine } from "@shared/components/ui/States";

type ActivityTab = "ACTIVITIES" | "SUMMARY";

export const ActivityPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const cid = Number(classId);

  const [activeTab, setActiveTab] = useState<ActivityTab>("ACTIVITIES");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const [isRegOpen, setIsRegOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const { user } = useAuth();
  const { myRole } = useMembers(classId!, user?.id);
  const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const {
    activities,
    isLoading: actLoading,
    error: actError,
    refresh: refreshActivities,
    createActivity,
    updateActivity,
    deleteActivity,
  } = useActivity(cid);
  const {
    summaries,
    isLoading: sumLoading,
    error: sumError,
    refresh: refreshSummaries,
  } = useSummary(cid);

  const handleOpenCreate = () => {
    setEditingActivity(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (act: Activity) => {
    setEditingActivity(act);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteId == null) return;
    await deleteActivity(pendingDeleteId);
    setPendingDeleteId(null);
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
    <div className="space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
            Hoạt động lớp
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Theo dõi hoạt động rèn luyện và lượt đăng ký của thành viên
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <SegmentedTabs<ActivityTab>
            ariaLabel="Chế độ xem hoạt động"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { id: "ACTIVITIES", label: "Hoạt động", count: activities.length },
              { id: "SUMMARY", label: "Thống kê" },
            ]}
          />
          {activeTab === "ACTIVITIES" && isAdminOrOwner ? (
            <Button variant="accent" size="sm" onClick={handleOpenCreate}>
              <Plus size={15} aria-hidden="true" />
              <span>Tạo hoạt động</span>
            </Button>
          ) : null}
        </div>
      </div>

      {activeTab === "ACTIVITIES" && actError ? (
        <ErrorState description={actError} onRetry={() => void refreshActivities()} />
      ) : null}

      {activeTab === "SUMMARY" && sumError ? (
        <ErrorState description={sumError} onRetry={() => void refreshSummaries()} />
      ) : null}

      {activeTab === "ACTIVITIES" ? (
        actLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="p-5 rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] space-y-3"
              >
                <SkeletonLine className="h-5 w-1/2" />
                <SkeletonLine className="h-4 w-5/6" />
                <SkeletonLine className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck size={20} aria-hidden="true" />}
            title="Chưa có hoạt động nào"
            description={
              isAdminOrOwner
                ? "Tạo hoạt động mới để thành viên đăng ký và nộp minh chứng."
                : "Hiện chưa có hoạt động nào diễn ra trong lớp."
            }
            actionLabel={isAdminOrOwner ? "Tạo hoạt động" : undefined}
            onAction={isAdminOrOwner ? handleOpenCreate : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activities.map((act) => (
              <ActivityCard
                key={act.id}
                activity={act}
                myRole={myRole || "CLASS_MEMBER"}
                onEdit={handleOpenEdit}
                onDelete={(id) => setPendingDeleteId(id)}
                onViewRegistrations={handleViewRegistrations}
              />
            ))}
          </div>
        )
      ) : (
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <SummaryTable summaries={summaries} isLoading={sumLoading} />
        </div>
      )}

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

      <ConfirmDialog
        isOpen={pendingDeleteId != null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Xóa hoạt động"
        description="Bạn có chắc chắn muốn xóa hoạt động này? Thao tác không thể hoàn tác."
        confirmLabel="Xóa hoạt động"
      />
    </div>
  );
};
