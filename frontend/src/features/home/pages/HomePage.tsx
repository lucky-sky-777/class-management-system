import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, ChevronDown, ChevronUp } from "lucide-react";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { useAuth } from "@features/auth";
import type { ClassItems } from "@features/home/types";
import { useToastStore } from "@app/store";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";
import { useHome } from "@features/home/hooks/useHome";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { Skeleton } from "@shared/components/ui/Skeleton";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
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
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const showClasses = showAll ? myClasses : myClasses.slice(0, 6);
  const showToast = useToastStore((state) => state.showToast);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () =>
      window.removeEventListener("refreshHomeClasses", handleRefresh);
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
    if (!openMenuId) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  const handleJoinSuggested = async (id: number, code: string) => {
    try {
      await joinClassMutation(code);
      removeSuggestedClass(id);
      refresh();
      showToast("Đã gửi yêu cầu tham gia nhóm.", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Không thể tham gia nhóm này.",
        ToastType.ERROR,
      );
      throw err;
    }
  };

  const handleToggleMenu = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setOpenMenuId((prev) => (prev === id ? null : id));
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

  const handleSaveEdit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editModal.classId) return;
    if (!editModal.name.trim()) {
      showToast("Tên nhóm không được để trống.", ToastType.WARNING);
      return;
    }
    setIsProcessing(true);
    try {
      await updateClassMutation(editModal.classId, {
        name: editModal.name.trim(),
        description: editModal.description.trim(),
      });
      setEditModal({ isOpen: false, classId: null, name: "", description: "" });
      showToast("Đã cập nhật thông tin nhóm.", ToastType.SUCCESS);
    } catch {
      showToast("Không thể cập nhật nhóm.", ToastType.ERROR);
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
        showToast("Đã xóa nhóm học.", ToastType.SUCCESS);
      } else {
        await leaveClassMutation(confirmModal.classId);
        showToast("Đã rời khỏi nhóm học.", ToastType.SUCCESS);
      }
      setConfirmModal({ isOpen: false, type: null, classId: null });
    } catch {
      showToast("Có lỗi xảy ra, vui lòng thử lại.", ToastType.ERROR);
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
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10 animate-fade-in"
      ref={menuContainerRef}
    >
      {/* Workspace header + joined groups */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[24px] font-semibold text-[var(--ink-1)] tracking-[-0.025em]">
                Nhóm học của bạn
              </h1>
              {!isLoading && myClasses.length > 0 ? (
                <span className="inline-flex items-center h-5 px-2 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[11px] font-medium text-[var(--ink-2)] tabular-nums">
                  {myClasses.length}
                </span>
              ) : null}
            </div>
            <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
              Quản lý tài liệu, thành viên và trao đổi trong từng lớp học.
            </p>
          </div>

          {myClasses.length > 6 ? (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn-ui btn-ui-ghost btn-ui-sm self-start sm:self-auto"
            >
              <span>
                {showAll ? "Thu gọn" : `Xem tất cả (${myClasses.length})`}
              </span>
              {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          ) : null}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="surface-card p-5 space-y-4">
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-20" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : myClasses.length > 0 ? (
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
                  onToggleMenu={(e) => handleToggleMenu(e, item.id)}
                  onEdit={(e) => handleEdit(e, item)}
                  onDelete={(e) => handleDelete(e, item.id)}
                  onLeave={(e) => handleLeave(e, item.id)}
                  onClick={() => handleClassClick(item)}
                />
              );
            })}
          </div>
        ) : error ? (
          <EmptyState
            title="Không thể tải danh sách nhóm học"
            description={error}
            action={
              <button
                type="button"
                onClick={refresh}
                className="btn-ui btn-ui-secondary btn-ui-sm"
              >
                Thử lại
              </button>
            }
          />
        ) : (
          <EmptyState
            icon={<FolderKanban size={20} strokeWidth={1.75} />}
            title="Bạn chưa tham gia nhóm học nào"
            description="Nhấn “Tạo nhóm” hoặc “Tham gia” trên thanh công cụ, hoặc chọn một nhóm gợi ý bên dưới."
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
        title={
          confirmModal.type === "delete"
            ? "Xóa nhóm học này?"
            : "Rời khỏi nhóm học?"
        }
        description={
          confirmModal.type === "delete"
            ? "Toàn bộ thư mục và tài liệu trong nhóm sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác."
            : "Bạn sẽ không còn quyền truy cập tài liệu riêng tư của nhóm sau khi rời đi."
        }
        confirmLabel={confirmModal.type === "delete" ? "Xóa nhóm" : "Rời nhóm"}
        tone={confirmModal.type === "delete" ? "danger" : "warning"}
        isLoading={isProcessing}
        onConfirm={handleConfirmAction}
        onClose={() =>
          setConfirmModal({ isOpen: false, type: null, classId: null })
        }
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal((prev) => ({ ...prev, isOpen: false }))}
        title="Chỉnh sửa thông tin nhóm"
        footer={
          <>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() =>
                setEditModal((prev) => ({ ...prev, isOpen: false }))
              }
              className="btn-ui btn-ui-secondary btn-ui-sm"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => handleSaveEdit()}
              className="btn-ui btn-ui-primary btn-ui-sm"
            >
              {isProcessing ? "Đang lưu…" : "Lưu thay đổi"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label htmlFor="edit-group-name" className="label-ui">
              Tên nhóm
            </label>
            <input
              id="edit-group-name"
              type="text"
              required
              value={editModal.name}
              onChange={(e) =>
                setEditModal((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Nhập tên nhóm…"
              className="input-ui"
            />
          </div>
          <div>
            <label htmlFor="edit-group-desc" className="label-ui">
              Mô tả
            </label>
            <textarea
              id="edit-group-desc"
              rows={3}
              value={editModal.description}
              onChange={(e) =>
                setEditModal((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Mô tả ngắn gọn về nội dung học tập của nhóm…"
              className="w-full p-3 rounded-[var(--r-control)] border border-[var(--rule-md)] bg-[var(--bg-surface)] text-[14px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-subtle)] resize-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
