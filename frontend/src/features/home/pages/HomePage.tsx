import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  EmptyState,
  Icons,
  Skeleton,
  UICard,
  UIInput,
  UISectionHeader,
} from "@/components/lg";
import { useHome } from "@features/home/hooks/useHome";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { useAuth } from "@features/auth";
import type { ClassItems } from "@features/home/types";
import { useToastStore } from "@app/store";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { Modal } from "@shared/components/ui/Modal";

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
  const myClasses = classes || [];
  const [showAll, setShowAll] = useState(false);

  const showClasses = showAll ? myClasses : myClasses.slice(0, 6);
  const showToast = useToastStore((state) => state.showToast);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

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

  const handleJoinSuggested = async (id: number, code: string) => {
    try {
      await joinClassMutation(code);
      removeSuggestedClass(id);
      refresh();
      showToast("Gửi yêu cầu tham gia thành công!", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Không thể tham gia nhóm này",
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

  const handleSaveEdit = async () => {
    if (!editModal.classId) return;
    if (!editModal.name.trim()) {
      showToast("Tên lớp không được để trống!", ToastType.WARNING);
      return;
    }
    setIsProcessing(true);
    try {
      await updateClassMutation(editModal.classId, {
        name: editModal.name,
        description: editModal.description,
      });
      setEditModal({ isOpen: false, classId: null, name: "", description: "" });
      showToast("Cập nhật thông tin lớp thành công!", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast("Lỗi khi cập nhật lớp: " + err, ToastType.ERROR);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (id: number) => {
    setConfirmModal({ isOpen: true, type: "delete", classId: id });
  };

  const handleLeave = (id: number) => {
    setConfirmModal({ isOpen: true, type: "leave", classId: id });
  };

  const handleConfirmAction = async () => {
    if (!confirmModal.classId || !confirmModal.type) return;
    setIsProcessing(true);
    try {
      if (confirmModal.type === "delete") {
        await deleteClassMutation(confirmModal.classId);
        showToast("Đã xóa lớp học!", ToastType.SUCCESS);
      } else if (confirmModal.type === "leave") {
        await leaveClassMutation(confirmModal.classId);
        showToast("Đã rời khỏi lớp!", ToastType.SUCCESS);
      }
      setConfirmModal({ isOpen: false, type: null, classId: null });
    } catch (err: unknown) {
      showToast("Có lỗi xảy ra: " + err, ToastType.ERROR);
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
    <div className="flex flex-col gap-8">
      <section>
        <UISectionHeader
          title="Không gian học tập"
          description={
            !isLoading && myClasses.length > 0
              ? `${myClasses.length} nhóm đang tham gia`
              : "Quản lý các nhóm học và lớp của bạn"
          }
          action={
            myClasses.length > 6 ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowAll((prev) => !prev)}
              >
                <span>{showAll ? "Thu gọn" : `Xem tất cả (${myClasses.length})`}</span>
                {showAll ? <Icons.ChevronUp size={14} /> : <Icons.ChevronDown size={14} />}
              </Button>
            ) : undefined
          }
        />

        {isLoading && (
          <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <UICard key={i} className="flex flex-col gap-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="mt-4 h-8 w-full" />
              </UICard>
            ))}
          </div>
        )}

        {!isLoading && myClasses.length > 0 && (
          <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2 xl:grid-cols-3">
            {showClasses.map((item) => {
              const isAdmin =
                user?.id &&
                item.owner_user_id &&
                String(user.id) === String(item.owner_user_id);
              return (
                <GroupCard
                  key={item.id}
                  item={item}
                  isAdmin={Boolean(isAdmin)}
                  onEdit={() => handleEdit(item)}
                  onDelete={() => handleDelete(item.id)}
                  onLeave={() => handleLeave(item.id)}
                  onClick={() => handleClassClick(item)}
                />
              );
            })}
          </div>
        )}

        {!isLoading && myClasses.length === 0 && !error && (
          <UICard>
            <EmptyState
              icon={<Icons.AcademicCap size={22} />}
              title="Bạn chưa tham gia nhóm học nào"
              body="Tạo nhóm mới ở thanh công cụ hoặc chọn một nhóm gợi ý bên dưới để bắt đầu."
            />
          </UICard>
        )}
      </section>

      <SuggestedGroups
        suggestions={suggestedClasses}
        isLoading={isSuggestedLoading}
        onJoin={handleJoinSuggested}
      />

      <Modal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, type: null, classId: null })}
        title={confirmModal.type === "delete" ? "Xóa lớp học?" : "Rời khỏi lớp học?"}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              disabled={isProcessing}
              onClick={() => setConfirmModal({ isOpen: false, type: null, classId: null })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="ui"
              disabled={isProcessing}
              onClick={handleConfirmAction}
            >
              {isProcessing
                ? "Đang xử lý..."
                : confirmModal.type === "delete"
                  ? "Xóa lớp"
                  : "Rời lớp"}
            </Button>
          </div>
        }
      >
        <p className="text-ui-body text-ink-2">
          {confirmModal.type === "delete"
            ? "Bạn có chắc chắn muốn xóa lớp học này không? Toàn bộ dữ liệu sẽ bị xóa vĩnh viễn."
            : "Bạn có chắc chắn muốn rời khỏi lớp học này không?"}
        </p>
      </Modal>

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ ...editModal, isOpen: false })}
        title="Chỉnh sửa thông tin nhóm"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              disabled={isProcessing}
              onClick={() => setEditModal({ ...editModal, isOpen: false })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="accent"
              size="ui"
              disabled={isProcessing}
              onClick={handleSaveEdit}
            >
              {isProcessing ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-class-name" className="text-ui-subhead text-ink-2">
              Tên nhóm
            </label>
            <UIInput
              id="edit-class-name"
              type="text"
              value={editModal.name}
              onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
              placeholder="Nhập tên nhóm..."
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-class-desc" className="text-ui-subhead text-ink-2">
              Mô tả
            </label>
            <textarea
              id="edit-class-desc"
              value={editModal.description}
              onChange={(e) => setEditModal({ ...editModal, description: e.target.value })}
              placeholder="Nhập mô tả ngắn gọn về nhóm..."
              rows={3}
              className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
