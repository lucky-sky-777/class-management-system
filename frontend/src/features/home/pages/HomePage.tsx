import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import { School } from "lucide-react";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { useAuth } from "@features/auth";
import type { ClassItems } from "@features/home/types";
import { useToastStore } from "@app/store";
import { GroupBanner } from "@/features/home/components/GroupBanner";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";
import { RecentDocuments } from "@/features/home/components/RecentDocuments";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { Modal } from "@shared/components/ui/Modal";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { Button } from "@shared/components/Button";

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
  const { suggestedClasses, isLoading: isSuggestedLoading } =
    useSuggestedClasses();
  const { user } = useAuth();
  const myClasses = classes || [];
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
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
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        openMenuId &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  const handleJoinSuggested = async (_id: number, code: string) => {
    try {
      await joinClassMutation(code);
      showToast("Gửi yêu cầu tham gia thành công!", ToastType.SUCCESS);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Không thể tham gia nhóm này";
      showToast(msg, ToastType.ERROR);
      throw err;
    }
  };

  const handleToggleMenu = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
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

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setOpenMenuId(null);
    setConfirmModal({ isOpen: true, type: "delete", classId: id });
  };

  const handleLeave = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setOpenMenuId(null);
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
    <div
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6"
      ref={menuContainerRef}
    >
      <GroupBanner />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8 min-w-0">
          <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-serif font-semibold text-[var(--ink-1)]">
                Nhóm học của bạn
              </h2>
              {myClasses.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAll(!showAll)}
                  className="text-sm text-[var(--primary-text)] font-semibold hover:underline"
                >
                  {showAll ? "Thu gọn" : `Xem tất cả (${myClasses.length})`}
                </button>
              )}
            </div>

            {isLoading && <PageLoader label="Đang đồng bộ danh sách lớp học…" minHeight="min-h-[220px]" />}

            {!isLoading && myClasses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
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
                      isOpenMenu={openMenuId === item.id}
                      onToggleMenu={(e) => handleToggleMenu(e, item.id)}
                      onEdit={(e) => handleEdit(e, item)}
                      onDelete={(e) => handleDelete(e, item.id)}
                      onLeave={(e) => handleLeave(e, item.id)}
                      onClick={() => handleClassClick(item)}
                    />
                  );
                })}
              </div>
            )}

            {!isLoading && myClasses.length === 0 && !error && (
              <EmptyState
                icon={<School className="w-5 h-5" />}
                title="Bạn chưa tham gia nhóm học nào"
                description="Tạo nhóm học mới hoặc nhập mã lớp từ giáo viên để bắt đầu."
              />
            )}
          </section>

          <SuggestedGroups
            suggestions={suggestedClasses}
            isLoading={isSuggestedLoading}
            onJoin={handleJoinSuggested}
          />
        </div>

        <RecentDocuments />
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() =>
          setConfirmModal({ isOpen: false, type: null, classId: null })
        }
        onConfirm={handleConfirmAction}
        isLoading={isProcessing}
        variant={confirmModal.type === "delete" ? "danger" : "warning"}
        title={
          confirmModal.type === "delete" ? "Xóa lớp học" : "Rời khỏi lớp học"
        }
        description={
          confirmModal.type === "delete"
            ? "Bạn có chắc chắn muốn xóa lớp học này không? Dữ liệu sẽ bị xóa vĩnh viễn."
            : "Bạn có chắc chắn muốn rời khỏi lớp học này?"
        }
        confirmText={confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ ...editModal, isOpen: false })}
        title="Chỉnh sửa lớp học"
        size="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-class-name" className="input-label">
              Tên lớp *
            </label>
            <div className="input-field">
              <input
                id="edit-class-name"
                type="text"
                value={editModal.name}
                onChange={(e) =>
                  setEditModal({ ...editModal, name: e.target.value })
                }
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-class-desc" className="input-label">
              Mô tả
            </label>
            <div className="input-field">
              <textarea
                id="edit-class-desc"
                value={editModal.description}
                onChange={(e) =>
                  setEditModal({ ...editModal, description: e.target.value })
                }
                rows={3}
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditModal({ ...editModal, isOpen: false })}
              disabled={isProcessing}
            >
              Hủy bỏ
            </Button>
            <Button type="submit" variant="primary" isLoading={isProcessing}>
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
