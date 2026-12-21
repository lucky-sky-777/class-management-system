import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, ChevronDown, ChevronUp } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { useAuth } from "@features/auth";
import type { ClassItems } from "@features/home/types";
import { useToastStore } from "@app/store";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { Modal } from "@shared/components/ui/Modal";
import { Input, Textarea } from "@shared/components/ui/Input";
import { Button } from "@shared/components/ui/Button";
import { EmptyState, ErrorState } from "@shared/components/ui/States";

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
  const showToast = useToastStore((s) => s.showToast);

  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: "delete" | "leave" | null;
    classId: number | null;
  }>({ isOpen: false, type: null, classId: null });
  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    classId: number | null;
    name: string;
    description: string;
  }>({ isOpen: false, classId: null, name: "", description: "" });
  const [isProcessing, setIsProcessing] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [openMenuId]);

  const showClasses = showAll ? classes : classes.slice(0, 6);

  const handleJoinSuggested = async (id: number, code: string) => {
    try {
      await joinClassMutation(code);
      removeSuggestedClass(id);
      showToast("Đã gửi yêu cầu tham gia nhóm học.", ToastType.SUCCESS);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tham gia nhóm này.",
        ToastType.ERROR,
      );
    }
  };

  const handleEdit = (e: React.MouseEvent, item: ClassItems) => {
    e.stopPropagation();
    setOpenMenuId(null);
    setEditModal({
      isOpen: true,
      classId: item.id,
      name: item.name,
      description: item.description || "",
    });
  };

  const handleSaveEdit = async () => {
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
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể cập nhật lớp học.",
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
      setConfirmModal({ isOpen: false, type: null, classId: null });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Có lỗi xảy ra.",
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
    <div
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-10"
      ref={menuContainerRef}
    >
      <section aria-labelledby="classes-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1
              id="classes-heading"
              className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]"
            >
              Nhóm học của bạn
            </h1>
            <p className="text-[13px] text-[var(--ink-3)] mt-0.5 tabular-nums">
              {isLoading ? "Đang tải…" : `${classes.length} lớp học`}
            </p>
          </div>

          {classes.length > 6 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll((v) => !v)}
            >
              <span>{showAll ? "Thu gọn" : `Xem tất cả (${classes.length})`}</span>
              {showAll ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )}
            </Button>
          ) : null}
        </div>

        {error ? (
          <ErrorState description={error} onRetry={refresh} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[190px] rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="skeleton h-5 w-1/3 rounded-full" />
                <div className="skeleton h-5 w-3/4 rounded-md" />
                <div className="skeleton h-4 w-full rounded-md" />
              </div>
            ))}
          </div>
        ) : classes.length > 0 ? (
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
                  isOpenMenu={openMenuId === item.id}
                  onToggleMenu={(e) => {
                    e.stopPropagation();
                    setOpenMenuId((prev) => (prev === item.id ? null : item.id));
                  }}
                  onEdit={(e) => handleEdit(e, item)}
                  onDelete={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(null);
                    setConfirmModal({
                      isOpen: true,
                      type: "delete",
                      classId: item.id,
                    });
                  }}
                  onLeave={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(null);
                    setConfirmModal({
                      isOpen: true,
                      type: "leave",
                      classId: item.id,
                    });
                  }}
                  onClick={() => handleClassClick(item)}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<FolderKanban size={20} />}
            title="Bạn chưa tham gia nhóm học nào"
            description="Tạo nhóm mới ở thanh trên hoặc tham gia một nhóm đề xuất bên dưới."
          />
        )}
      </section>

      <SuggestedGroups
        suggestions={suggestedClasses}
        isLoading={isSuggestedLoading}
        onJoin={handleJoinSuggested}
      />

      <ConfirmDialog
        isOpen={confirmModal.isOpen}
        onClose={() =>
          setConfirmModal({ isOpen: false, type: null, classId: null })
        }
        onConfirm={handleConfirmAction}
        isLoading={isProcessing}
        tone="danger"
        title={confirmModal.type === "delete" ? "Xóa lớp học?" : "Rời khỏi lớp?"}
        description={
          confirmModal.type === "delete"
            ? "Toàn bộ thư mục và tài liệu trong lớp sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác."
            : "Bạn sẽ không còn truy cập được vào tài liệu nội bộ của lớp này."
        }
        confirmLabel={confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal((prev) => ({ ...prev, isOpen: false }))}
        title="Chỉnh sửa thông tin lớp"
        description="Cập nhật tên và mô tả hiển thị của nhóm học."
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={isProcessing}
              onClick={() => setEditModal((prev) => ({ ...prev, isOpen: false }))}
            >
              Hủy
            </Button>
            <Button
              variant="accent"
              size="sm"
              isLoading={isProcessing}
              onClick={handleSaveEdit}
            >
              {isProcessing ? "Đang lưu…" : "Lưu thay đổi"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Tên lớp học"
            value={editModal.name}
            onChange={(e) =>
              setEditModal((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Nhập tên lớp…"
            required
          />
          <Textarea
            label="Mô tả"
            rows={3}
            value={editModal.description}
            onChange={(e) =>
              setEditModal((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Mô tả ngắn gọn về nhóm học…"
          />
        </div>
      </Modal>
    </div>
  );
};
