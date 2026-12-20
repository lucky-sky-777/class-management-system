import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, ChevronDown, ChevronUp, Inbox } from "lucide-react";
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
  Skeleton,
  Textarea,
} from "@shared/components/ui";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return fallback;
}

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

  const myClasses = classes || [];
  const [showAll, setShowAll] = useState(false);
  const showClasses = showAll ? myClasses : myClasses.slice(0, 6);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-12 pb-20">
      {/* Section 1: My Classes */}
      <section aria-labelledby="my-classes-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--rule)] mb-6">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-[var(--r-md)] bg-[var(--primary-fill)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <FolderKanban size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1
                  id="my-classes-heading"
                  className="text-xl font-bold text-[var(--ink-1)] tracking-tight"
                >
                  Không gian học tập
                </h1>
                {!isLoading && myClasses.length > 0 && (
                  <span className="tabular-nums text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)]">
                    {myClasses.length}
                  </span>
                )}
              </div>
            </div>
          </div>

          {myClasses.length > 6 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll((prev) => !prev)}
              rightIcon={
                showAll ? (
                  <ChevronUp size={15} aria-hidden="true" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" />
                )
              }
            >
              {showAll ? "Thu gọn" : `Xem tất cả (${myClasses.length})`}
            </Button>
          )}
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4 h-[200px]"
              >
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="pt-4 flex items-center justify-between">
                  <Skeleton className="h-7 w-28" />
                  <Skeleton className="h-7 w-20" />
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

        {!isLoading && !error && myClasses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {showClasses.map((item) => {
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
        )}

        {!isLoading && !error && myClasses.length === 0 && (
          <EmptyState
            icon={<Inbox size={22} />}
            title="Bạn chưa tham gia nhóm học nào"
            description="Tạo nhóm mới ở thanh trên cùng hoặc chọn một nhóm gợi ý bên dưới để bắt đầu."
          />
        )}
      </section>

      {/* Section 2: Suggested Groups */}
      <SuggestedGroups
        suggestions={suggestedClasses}
        isLoading={isSuggestedLoading}
        onJoin={handleJoinSuggested}
      />

      {/* Confirm Delete / Leave Modal */}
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
              <strong className="text-[var(--ink-1)]">{confirmModal.className}</strong>{" "}
              không? Toàn bộ dữ liệu liên quan sẽ bị xóa vĩnh viễn.
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn rời khỏi lớp{" "}
              <strong className="text-[var(--ink-1)]">{confirmModal.className}</strong>{" "}
              không?
            </>
          )
        }
        confirmText={confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
      />

      {/* Edit Class Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={
          isProcessing
            ? () => {}
            : () => setEditModal((prev) => ({ ...prev, isOpen: false }))
        }
        closeOnBackdrop={!isProcessing}
        size="md"
        title="Chỉnh sửa thông tin nhóm"
        subtitle="Cập nhật tên và mô tả hiển thị của lớp học"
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
          <FormField label="Tên nhóm" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                value={editModal.name}
                onChange={(e) =>
                  setEditModal((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Nhập tên nhóm…"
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
                placeholder="Nhập mô tả ngắn gọn về nhóm…"
              />
            )}
          </FormField>
        </form>
      </Modal>
    </div>
  );
};
