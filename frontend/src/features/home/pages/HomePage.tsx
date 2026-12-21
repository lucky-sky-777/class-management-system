import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
import { useHome } from "@features/home/hooks/useHome";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { useAuth } from "@features/auth";
import { useToastStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import {
  Button,
  ConfirmModal,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  Modal,
  PageHeader,
  Skeleton,
  Tabs,
  Textarea,
  type TabItem,
} from "@shared/components/ui";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return fallback;
}

type ClassFilterKey = "ALL" | "JOINED" | "PENDING";

export const HomePage = () => {
  const navigate = useNavigate();
  const {
    classes,
    isLoading,
    error,
    refresh,
    deleteClassMutation,
    leaveClassMutation,
    updateClassMutation,
    joinClassMutation,
  } = useHome();
  const {
    suggestedClasses,
    isLoading: isSuggestedLoading,
    removeSuggestedClass,
  } = useSuggestedClasses();
  const { user } = useAuth();
  const showToast = useToastStore((state) => state.showToast);

  const myClasses = useMemo(() => classes || [], [classes]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClassFilterKey>("ALL");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  const joinedCount = useMemo(
    () => myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
    [myClasses],
  );
  const pendingCount = useMemo(
    () => myClasses.filter((c) => c.status !== ClassStatus.JOINED).length,
    [myClasses],
  );

  const filterTabs: TabItem<ClassFilterKey>[] = useMemo(
    () => [
      { id: "ALL", label: "Tất cả", count: myClasses.length },
      { id: "JOINED", label: "Đã tham gia", count: joinedCount },
      { id: "PENDING", label: "Chờ duyệt", count: pendingCount },
    ],
    [myClasses.length, joinedCount, pendingCount],
  );

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myClasses.filter((item) => {
      if (statusFilter === "JOINED" && item.status !== ClassStatus.JOINED) return false;
      if (statusFilter === "PENDING" && item.status === ClassStatus.JOINED) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        Boolean(item.description?.toLowerCase().includes(q))
      );
    });
  }, [myClasses, statusFilter, searchQuery]);

  const isFiltering = statusFilter !== "ALL" || searchQuery.trim().length > 0;
  const displayedClasses =
    showAll || isFiltering ? filteredClasses : filteredClasses.slice(0, 6);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: "delete" | "leave" | null;
    classId: number | null;
    className: string;
  }>({ isOpen: false, type: null, classId: null, className: "" });

  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    classId: number | null;
    name: string;
    description: string;
  }>({ isOpen: false, classId: null, name: "", description: "" });

  const [isProcessing, setIsProcessing] = useState(false);

  const handleJoinSuggested = async (id: number, code: string) => {
    try {
      await joinClassMutation(code);
      removeSuggestedClass(id);
      refresh();
      showToast("Đã gửi yêu cầu tham gia nhóm học.", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        extractErrorMessage(err, "Không thể tham gia nhóm này."),
        ToastType.ERROR,
      );
      throw err;
    }
  };

  const handleEdit = (item: ClassItems) => {
    setEditModal({
      isOpen: true,
      classId: item.id,
      name: item.name,
      description: item.description || "",
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal.classId) return;
    if (!editModal.name.trim()) {
      showToast("Tên lớp không được để trống.", ToastType.WARNING);
      return;
    }
    setIsProcessing(true);
    try {
      await updateClassMutation(editModal.classId, {
        name: editModal.name.trim(),
        description: editModal.description.trim(),
      });
      setEditModal({ isOpen: false, classId: null, name: "", description: "" });
      showToast("Cập nhật thông tin lớp thành công.", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        extractErrorMessage(err, "Không thể cập nhật thông tin lớp."),
        ToastType.ERROR,
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmModal.classId || !confirmModal.type) return;
    setIsProcessing(true);
    try {
      if (confirmModal.type === "delete") {
        await deleteClassMutation(confirmModal.classId);
        showToast("Đã xóa lớp học.", ToastType.SUCCESS);
      } else {
        await leaveClassMutation(confirmModal.classId);
        showToast("Đã rời khỏi lớp học.", ToastType.SUCCESS);
      }
      setConfirmModal({ isOpen: false, type: null, classId: null, className: "" });
    } catch (err: unknown) {
      showToast(
        extractErrorMessage(err, "Có lỗi xảy ra, vui lòng thử lại."),
        ToastType.ERROR,
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClassClick = (item: ClassItems) => {
    if (item.status === ClassStatus.JOINED) {
      navigate(`/class/${item.id}/document`);
      return;
    }
    showToast(
      "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
      ToastType.WARNING,
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Lớp học"
        description="Truy cập nhanh các lớp đã tham gia hoặc khám phá nhóm học cộng đồng."
        actions={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() => window.dispatchEvent(new Event("openJoinClassModal"))}
              leftIcon={<Icons.LogIn size={15} />}
            >
              Tham gia bằng mã
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => window.dispatchEvent(new Event("openCreateClassModal"))}
              leftIcon={<Icons.Plus size={15} />}
            >
              Tạo lớp mới
            </Button>
          </>
        }
      />

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <Tabs
            items={filterTabs}
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Lọc trạng thái lớp học"
            className="sm:flex-1"
          />

          <div className="w-full sm:w-64">
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên hoặc mã lớp…"
              aria-label="Tìm kiếm lớp học"
              leftIcon={<Icons.Search size={15} />}
            />
          </div>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="space-y-4 rounded-ui-card border border-hairline bg-surface p-4"
              >
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex items-center justify-between pt-3">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && error && (
          <ErrorState
            title="Không thể tải danh sách lớp học"
            message={error}
            onRetry={refresh}
          />
        )}

        {!isLoading && !error && displayedClasses.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {displayedClasses.map((item) => {
                const isAdmin = Boolean(
                  user?.id &&
                    item.owner_user_id &&
                    String(user.id) === String(item.owner_user_id),
                );
                return (
                  <GroupCard
                    key={item.id}
                    item={item}
                    isAdmin={isAdmin}
                    onEdit={() => handleEdit(item)}
                    onDelete={() =>
                      setConfirmModal({
                        isOpen: true,
                        type: "delete",
                        classId: item.id,
                        className: item.name,
                      })
                    }
                    onLeave={() =>
                      setConfirmModal({
                        isOpen: true,
                        type: "leave",
                        classId: item.id,
                        className: item.name,
                      })
                    }
                    onClick={() => handleClassClick(item)}
                  />
                );
              })}
            </div>

            {!isFiltering && filteredClasses.length > 6 && (
              <div className="flex justify-center pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAll((prev) => !prev)}
                  rightIcon={
                    showAll ? (
                      <Icons.ChevronUp size={15} />
                    ) : (
                      <Icons.ChevronDown size={15} />
                    )
                  }
                >
                  {showAll
                    ? "Thu gọn danh sách"
                    : `Xem tất cả ${filteredClasses.length} lớp`}
                </Button>
              </div>
            )}
          </>
        )}

        {!isLoading && !error && displayedClasses.length === 0 && (
          <div className="rounded-ui-card border border-hairline bg-surface">
            <EmptyState
              icon={<Icons.Inbox size={22} />}
              title={
                isFiltering
                  ? "Không tìm thấy lớp học phù hợp"
                  : "Bạn chưa tham gia lớp học nào"
              }
              description={
                isFiltering
                  ? "Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm."
                  : "Tạo lớp mới, nhập mã lớp từ bạn bè hoặc chọn một lớp gợi ý bên dưới."
              }
              action={
                isFiltering ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("ALL");
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => window.dispatchEvent(new Event("openCreateClassModal"))}
                    leftIcon={<Icons.Plus size={14} />}
                  >
                    Tạo lớp đầu tiên
                  </Button>
                )
              }
            />
          </div>
        )}
      </section>

      <SuggestedGroups
        suggestions={suggestedClasses}
        isLoading={isSuggestedLoading}
        onJoin={handleJoinSuggested}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() =>
          setConfirmModal({ isOpen: false, type: null, classId: null, className: "" })
        }
        onConfirm={handleConfirmAction}
        isLoading={isProcessing}
        variant={confirmModal.type === "delete" ? "danger" : "warning"}
        title={confirmModal.type === "delete" ? "Xóa lớp học?" : "Rời khỏi lớp học?"}
        description={
          confirmModal.type === "delete" ? (
            <>
              Bạn có chắc chắn muốn xóa lớp{" "}
              <strong className="font-medium text-ink">{confirmModal.className}</strong>{" "}
              không? Toàn bộ dữ liệu liên quan sẽ bị xóa vĩnh viễn.
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn rời khỏi lớp{" "}
              <strong className="font-medium text-ink">{confirmModal.className}</strong>{" "}
              không?
            </>
          )
        }
        confirmText={confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={
          isProcessing
            ? () => {}
            : () => setEditModal((prev) => ({ ...prev, isOpen: false }))
        }
        closeOnBackdrop={!isProcessing}
        size="md"
        title="Chỉnh sửa thông tin lớp"
        subtitle="Cập nhật tên và mô tả hiển thị của lớp học."
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setEditModal((prev) => ({ ...prev, isOpen: false }))}
              disabled={isProcessing}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="edit-class-form"
              variant="primary"
              isLoading={isProcessing}
              loadingText="Đang lưu…"
            >
              Lưu thay đổi
            </Button>
          </div>
        }
      >
        <form id="edit-class-form" onSubmit={handleSaveEdit} className="space-y-4">
          <FormField label="Tên lớp học" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                value={editModal.name}
                onChange={(e) =>
                  setEditModal((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Nhập tên lớp học…"
                required
              />
            )}
          </FormField>

          <FormField label="Mô tả">
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                rows={3}
                value={editModal.description}
                onChange={(e) =>
                  setEditModal((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Nhập mô tả ngắn gọn về lớp…"
              />
            )}
          </FormField>
        </form>
      </Modal>
    </div>
  );
};
