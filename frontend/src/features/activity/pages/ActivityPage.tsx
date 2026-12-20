import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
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
  Card,
  ConfirmModal,
  EmptyState,
  ErrorState,
  SearchInput,
  SectionHeader,
  Skeleton,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

type TabKey = "ACTIVITIES" | "SUMMARY";
type TypeFilterKey = "ALL" | "MANDATORY" | "VOLUNTARY";

export const ActivityPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const cid = Number(classId);

  const [activeTab, setActiveTab] = useState<TabKey>("ACTIVITIES");
  const [typeFilter, setTypeFilter] = useState<TypeFilterKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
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
      { id: "ACTIVITIES", label: "Hoạt động", count: activities.length },
      { id: "SUMMARY", label: "Thống kê rèn luyện" },
    ],
    [activities.length],
  );

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((act) => {
      if (typeFilter === "MANDATORY" && !act.isMandatory) return false;
      if (typeFilter === "VOLUNTARY" && act.isMandatory) return false;
      if (!q) return true;
      return (
        act.name.toLowerCase().includes(q) ||
        Boolean(act.description?.toLowerCase().includes(q)) ||
        Boolean(act.location?.toLowerCase().includes(q))
      );
    });
  }, [activities, typeFilter, searchQuery]);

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
    <div className="space-y-6">
      <SectionHeader
        title="Hoạt động lớp học"
        description="Theo dõi sự kiện, đăng ký tham gia và điểm rèn luyện tích lũy."
        action={
          isAdminOrOwner ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenCreate}
              leftIcon={<Icons.Plus size={15} />}
            >
              Tạo hoạt động
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Tabs
          items={tabs}
          value={activeTab}
          onChange={setActiveTab}
          variant="underline"
          ariaLabel="Chế độ xem hoạt động"
        />

        {activeTab === "ACTIVITIES" && activities.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-44 flex-1 sm:w-56">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Tìm hoạt động, địa điểm…"
              />
            </div>
            <Tabs<TypeFilterKey>
              variant="segmented"
              ariaLabel="Lọc loại hoạt động"
              value={typeFilter}
              onChange={setTypeFilter}
              items={[
                { id: "ALL", label: "Tất cả" },
                { id: "MANDATORY", label: "Bắt buộc" },
                { id: "VOLUNTARY", label: "Tự nguyện" },
              ]}
            />
          </div>
        )}
      </div>

      {activeError && <ErrorState message={activeError} />}

      {activeTab === "ACTIVITIES" && (
        <div role="tabpanel">
          {actLoading ? (
            <div
              role="status"
              aria-label="Đang tải danh sách hoạt động…"
              className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            >
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} padded className="space-y-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </Card>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Calendar size={20} />}
                title={
                  activities.length === 0
                    ? "Chưa có hoạt động nào"
                    : "Không có hoạt động nào khớp bộ lọc"
                }
                description={
                  activities.length === 0
                    ? isAdminOrOwner
                      ? "Tạo hoạt động mới để các thành viên đăng ký và tích lũy điểm rèn luyện."
                      : "Hiện chưa có hoạt động nào diễn ra trong lớp."
                    : "Thử xóa từ khóa hoặc chuyển bộ lọc về Tất cả."
                }
                action={
                  activities.length === 0 && isAdminOrOwner ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleOpenCreate}
                      leftIcon={<Icons.Plus size={15} />}
                    >
                      Tạo hoạt động
                    </Button>
                  ) : activities.length > 0 ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setTypeFilter("ALL");
                      }}
                    >
                      Đặt lại bộ lọc
                    </Button>
                  ) : undefined
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredActivities.map((act) => (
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
        <div role="tabpanel">
          <Card className="overflow-hidden">
            <SummaryTable summaries={summaries} isLoading={sumLoading} />
          </Card>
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
            <strong className="font-semibold text-ink">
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
