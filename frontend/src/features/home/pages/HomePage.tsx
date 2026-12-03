import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import {
  Edit2,
  AlertTriangle,
  FolderKanban,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { useAuth } from "@features/auth";
import type { ClassItems } from "@features/home/types";
import { useToastStore } from "@app/store";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";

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
      removeSuggestedClass(id);
      refresh();
      showToast("Gửi yêu cầu tham gia thành công!", ToastType.SUCCESS);
    } catch (error: any) {
      showToast(
        error.message || "Không thể tham gia nhóm này",
        ToastType.ERROR,
      );
      throw error;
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
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-14"
      ref={menuContainerRef}
    >
      {/* Phần 1: Không gian học tập */}
      <section>
        <div className="flex items-end justify-between border-b-2 border-[var(--ink-1)] pb-3 mb-6">
          <div className="flex items-center gap-2.5">
            <FolderKanban size={20} className="text-[var(--primary)]" />
            <h1 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
              Không gian học tập
            </h1>
            {!isLoading && myClasses.length > 0 && (
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--ink-1)] text-[var(--bg-surface)]">
                {myClasses.length}
              </span>
            )}
          </div>

          {myClasses.length > 6 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-1)] hover:text-[var(--primary)] transition-colors"
            >
              <span>
                {showAll ? "Thu gọn" : `Xem tất cả (${myClasses.length})`}
              </span>
              {showAll ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            </button>
          )}
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="h-[220px] rounded-2xl border-2 border-[var(--rule)] bg-[var(--bg-surface)] animate-pulse" />
            <div className="h-[220px] rounded-2xl border-2 border-[var(--rule)] bg-[var(--bg-surface)] animate-pulse" />
            <div className="h-[220px] rounded-2xl border-2 border-[var(--rule)] bg-[var(--bg-surface)] animate-pulse" />
          </div>
        )}

        {!isLoading && myClasses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
          <div className="py-16 px-6 rounded-2xl border-2 border-dashed border-[var(--ink-1)]/25 bg-[var(--bg-surface)] text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--ink-3)] mb-2">
              Chưa có dữ liệu
            </p>
            <p className="text-base font-extrabold text-[var(--ink-1)]">
              Bạn chưa tham gia nhóm học nào
            </p>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Tạo nhóm mới ở thanh công cụ hoặc chọn một nhóm bên dưới để bắt
              đầu.
            </p>
          </div>
        )}
      </section>

      {/* Phần 2: Khám phá cộng đồng */}
      <SuggestedGroups
        suggestions={suggestedClasses}
        isLoading={isSuggestedLoading}
        onJoin={handleJoinSuggested}
      />

      {/* Hộp thoại xác nhận */}
      {confirmModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() =>
            setConfirmModal({ isOpen: false, type: null, classId: null })
          }
        >
          <div
            className="bg-[var(--bg-surface)] w-full max-w-sm rounded-3xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] ring-1 ring-[var(--ink-1)]/10 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Phần nội dung với dải màu gradient nhẹ phía trên */}
            <div
              className={`p-6 pb-5 bg-gradient-to-b ${
                confirmModal.type === "delete"
                  ? "from-[var(--red)]/12 via-[var(--red)]/4 to-transparent"
                  : "from-[var(--amber)]/15 via-[var(--amber)]/5 to-transparent"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
                  confirmModal.type === "delete"
                    ? "bg-[var(--red-fill)] text-[var(--red-text)]"
                    : "bg-[var(--amber-fill)] text-[var(--amber-text)]"
                }`}
              >
                <AlertTriangle size={22} />
              </div>

              <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
                {confirmModal.type === "delete"
                  ? "Xóa lớp học?"
                  : "Rời khỏi lớp học?"}
              </h3>

              <p className="text-[var(--ink-2)] text-xs leading-relaxed">
                {confirmModal.type === "delete"
                  ? "Bạn có chắc chắn muốn xóa lớp học này không? Toàn bộ dữ liệu sẽ bị xóa vĩnh viễn."
                  : "Bạn có chắc chắn muốn rời khỏi lớp học này không?"}
              </p>
            </div>

            {/* Footer chia 2 nút cân đối */}
            <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({ isOpen: false, type: null, classId: null })
                }
                disabled={isProcessing}
                className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 rounded-xl transition-all"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={isProcessing}
                className={`w-full py-2.5 text-xs font-bold text-white rounded-xl transition-all active:scale-95 ${
                  confirmModal.type === "delete"
                    ? "bg-[var(--red)] hover:bg-[var(--red-text)]"
                    : "bg-[var(--amber)] hover:bg-[var(--amber-text)]"
                }`}
              >
                {confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại xác nhận */}
      {confirmModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() =>
            setConfirmModal({ isOpen: false, type: null, classId: null })
          }
        >
          <div
            className="bg-[var(--bg-surface)] w-full max-w-sm rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Phần nội dung với dải màu gradient nhẹ phía trên */}
            <div
              className={`p-6 pb-5 bg-gradient-to-b ${
                confirmModal.type === "delete"
                  ? "from-[var(--red)]/12 via-[var(--red)]/4 to-transparent"
                  : "from-[var(--amber)]/15 via-[var(--amber)]/5 to-transparent"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl border border-[var(--ink-1)]/15 flex items-center justify-center mb-4 ${
                  confirmModal.type === "delete"
                    ? "bg-[var(--red-fill)] text-[var(--red-text)]"
                    : "bg-[var(--amber-fill)] text-[var(--amber-text)]"
                }`}
              >
                <AlertTriangle size={22} />
              </div>

              <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
                {confirmModal.type === "delete"
                  ? "Xóa lớp học?"
                  : "Rời khỏi lớp học?"}
              </h3>

              <p className="text-[var(--ink-2)] text-xs leading-relaxed">
                {confirmModal.type === "delete"
                  ? "Bạn có chắc chắn muốn xóa lớp học này không? Toàn bộ dữ liệu sẽ bị xóa vĩnh viễn."
                  : "Bạn có chắc chắn muốn rời khỏi lớp học này không?"}
              </p>
            </div>

            {/* Footer chia 2 nút cân đối */}
            <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({ isOpen: false, type: null, classId: null })
                }
                disabled={isProcessing}
                className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={isProcessing}
                className={`w-full py-2.5 text-xs font-bold text-white border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 ${
                  confirmModal.type === "delete"
                    ? "bg-[var(--red)] hover:bg-[var(--red-text)]"
                    : "bg-[var(--amber)] hover:bg-[var(--amber-text)]"
                }`}
              >
                {confirmModal.type === "delete" ? "Xóa lớp" : "Rời lớp"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại chỉnh sửa */}
      {editModal.isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() => setEditModal({ ...editModal, isOpen: false })}
        >
          <div
            className="bg-[var(--bg-surface)] w-full max-w-md rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header có dải gradient nhẹ */}
            <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
                <Edit2 size={20} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
                  Chỉnh sửa thông tin nhóm
                </h3>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  Cập nhật tên và mô tả hiển thị của lớp học
                </p>
              </div>
            </div>

            {/* Form nhập liệu */}
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Tên nhóm *
                </label>
                <input
                  type="text"
                  value={editModal.name}
                  onChange={(e) =>
                    setEditModal({ ...editModal, name: e.target.value })
                  }
                  placeholder="Nhập tên nhóm..."
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Mô tả
                </label>
                <textarea
                  value={editModal.description}
                  onChange={(e) =>
                    setEditModal({ ...editModal, description: e.target.value })
                  }
                  placeholder="Nhập mô tả ngắn gọn về nhóm..."
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all resize-none [color-scheme:light_dark]"
                  rows={3}
                />
              </div>
            </div>

            {/* Footer chia 2 nút cân đối */}
            <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEditModal({ ...editModal, isOpen: false })}
                disabled={isProcessing}
                className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isProcessing}
                className="w-full py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95"
              >
                {isProcessing ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
