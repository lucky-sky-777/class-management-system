import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
  Button,
  EmptyState,
  Icons,
  SegmentedControl,
  Skeleton,
  UICard,
} from "@/components/lg";
import { useActivity } from "@features/activity/hooks/useActivity";
import { useSummary } from "@features/activity/hooks/useSummary.ts";
import { ActivityCard } from "@features/activity/components/ActivityCard";
import { ActivityFormModal } from "@features/activity/components/ActivityFormModal";
import { RegistrationPanel } from "@features/activity/components/RegistrationPanel";
import { SummaryTable } from "@features/activity/components/SummaryTable";
import type { Activity, CreateActivityDTO } from "@features/activity/types";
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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegOpen, setIsRegOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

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
    <div className="flex flex-col gap-app-gap">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Mục hoạt động"
          size="sm"
          options={[
            { value: "ACTIVITIES", label: "Danh sách hoạt động" },
            { value: "SUMMARY", label: "Thống kê rèn luyện" },
          ]}
          value={activeTab}
          onChange={(val) => setActiveTab(val as Tab)}
        />

        {activeTab === "ACTIVITIES" && isAdminOrOwner && (
          <Button type="button" variant="accent" size="ui" onClick={handleOpenCreate}>
            <Icons.Plus size={16} />
            Tạo hoạt động
          </Button>
        )}
      </div>

      {((actError && activeTab === Tab.ACTIVITIES) ||
        (sumError && activeTab === Tab.SUMMARY)) && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-ui-control bg-danger/10 px-4 py-3 text-ui-callout text-danger-text"
        >
          <Icons.Warning size={16} className="shrink-0" />
          <span>{actError || sumError}</span>
        </div>
      )}

      {activeTab === "ACTIVITIES" && (
        <div>
          {actLoading ? (
            <div className="grid grid-cols-1 gap-app-gap lg:grid-cols-2">
              {[1, 2].map((i) => (
                <UICard key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </UICard>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <UICard>
              <EmptyState
                icon={<Icons.CalendarDays size={22} />}
                title="Chưa có hoạt động nào"
                body={
                  isAdminOrOwner
                    ? "Tạo hoạt động mới để các thành viên đăng ký tham gia."
                    : "Hiện chưa có hoạt động nào diễn ra."
                }
                action={
                  isAdminOrOwner ? (
                    <Button type="button" variant="accent" size="ui" onClick={handleOpenCreate}>
                      <Icons.Plus size={16} />
                      Tạo hoạt động
                    </Button>
                  ) : undefined
                }
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap lg:grid-cols-2">
              {activities.map((act) => (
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

      {activeTab === "SUMMARY" && (
        <UICard padded={false} className="overflow-hidden">
          <SummaryTable summaries={summaries} isLoading={sumLoading} />
        </UICard>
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
    </div>
  );
};
