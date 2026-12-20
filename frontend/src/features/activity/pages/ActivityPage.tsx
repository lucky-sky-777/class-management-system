import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Calendar, Plus } from "lucide-react";
import { useActivity } from "@features/activity/hooks/useActivity";
import { useSummary } from "@features/activity/hooks/useSummary.ts";
import { ActivityCard } from "@features/activity/components/ActivityCard";
import { ActivityFormModal } from "@features/activity/components/ActivityFormModal";
import { RegistrationPanel } from "@features/activity/components/RegistrationPanel";
import { SummaryTable } from "@features/activity/components/SummaryTable";
import type { Activity, CreateActivityDTO } from "@features/activity/types";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import {
  Button,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Skeleton,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

type TabKey = "ACTIVITIES" | "SUMMARY";

export const ActivityPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const cid = Number(classId);

  const [activeTab, setActiveTab] = useState<TabKey>("ACTIVITIES");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isRegOpen, setIsRegOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const { user } = useAuth();
  const { myRole } = useMembers(classId || "", user?.id);
  const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const {
    activities,
    isLoading: actLoading,
    error: actError,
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

  const tabs: TabItem<TabKey>[] = useMemo(
    () => [
      { id: "ACTIVITIES", label: "Danh sách hoạt động", count: activities.length },
      { id: "SUMMARY", label: "Thống kê rèn luyện" },
    ],
    [activities.length],
  );

  const handleOpenCreate = () => {
    setEditingActivity(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (act: Activity) => {
    setEditingActivity(act);
    setIsFormOpen(true);
  };

  const handleRequestDelete = (id: number) => {
    const target = activities.find((a) => Number(a.id) === Number(id)) || null;
    setDeletingActivity(target);
  };

  const handleConfirmDelete = async () => {
    if (!deletingActivity) return;
    setIsDeleting(true);
    try {
      await deleteActivity(deletingActivity.id as number);
      setDeletingActivity(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFormSubmit = async (dto: CreateActivityDTO) => {
    setIsSubmitting(true);
    try {
      return editingActivity
        ? await updateActivity(editingActivity.id as number, dto)
        : await createActivity(dto);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewRegistrations = (act: Activity) => {
    setSelectedActivity(act);
    setIsRegOpen(true);
  };

  const activeError = activeTab === "ACTIVITIES" ? actError : sumError;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Hoạt động lớp học
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1">
            Theo dõi sự kiện, đăng ký tham gia và điểm rèn luyện tích lũy.
          </p>
        </div>

        {isAdminOrOwner && (
          <Button
            variant="primary"
            size="md"
            onClick={handleOpenCreate}
            leftIcon={<Plus size={16} aria-hidden="true" />}
          >
            Tạo hoạt động
          </Button>
        )}
      </div>

      <Tabs
        items={tabs}
        value={activeTab}
        onChange={setActiveTab}
        variant="underline"
        ariaLabel="Chế độ xem hoạt động"
      />

      {activeError && <ErrorState message={activeError} />}

      {activeTab === "ACTIVITIES" && (
        <div role="tabpanel">
          {actLoading ? (
            <div
              role="status"
              aria-label="Đang tải danh sách hoạt động…"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4"
                >
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <EmptyState
              icon={<Calendar size={22} />}
              title="Chưa có hoạt động nào"
              description={
                isAdminOrOwner
                  ? "Tạo hoạt động mới để các thành viên đăng ký và tích lũy điểm rèn luyện."
                  : "Hiện chưa có hoạt động nào diễn ra trong lớp."
              }
              action={
                isAdminOrOwner ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleOpenCreate}
                    leftIcon={<Plus size={15} aria-hidden="true" />}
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
                  onDelete={handleRequestDelete}
                  onViewRegistrations={handleViewRegistrations}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "SUMMARY" && (
        <div
          role="tabpanel"
          className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-4 sm:p-6"
        >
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
        onChanged={refreshSummaries}
      />

      <ConfirmModal
        isOpen={Boolean(deletingActivity)}
        onClose={() => !isDeleting && setDeletingActivity(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        variant="danger"
        title="Xóa hoạt động?"
        description={
          <>
            Bạn có chắc chắn muốn xóa hoạt động{" "}
            <strong className="text-[var(--ink-1)]">
              “{deletingActivity?.name}”
            </strong>{" "}
            không?
          </>
        }
        confirmText="Xóa hoạt động"
      />
    </div>
  );
};
