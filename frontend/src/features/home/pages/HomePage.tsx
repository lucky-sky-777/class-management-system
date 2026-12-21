import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { useHome } from "@features/home/hooks/useHome";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { useAuth } from "@features/auth";
import { useToastStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import {
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Skeleton,
  Tabs,
  Textarea,
  type TabItem,
} from "@shared/components/ui";
import { GroupCard } from "@/features/home/components/GroupCard";
import { SuggestedGroups } from "@/features/home/components/SuggestedGroups";

type ClassFilter = "all" | "owned" | "joined" | "pending";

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

  const myClasses = useMemo(() => classes || [], [classes]);
  const [filter, setFilter] = useState<ClassFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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

  const isOwnerOf = (item: ClassItems) =>
    Boolean(
      user?.id &&
        item.owner_user_id &&
        String(user.id) === String(item.owner_user_id),
    );

  const counts = useMemo(() => {
    let owned = 0;
    let joined = 0;
    let pending = 0;
    for (const c of myClasses) {
      if (c.status === ClassStatus.PENDING_REQUEST) pending += 1;
      else joined += 1;
      if (user?.id && c.owner_user_id && String(user.id) === String(c.owner_user_id)) {
        owned += 1;
      }
    }
    return { all: myClasses.length, owned, joined, pending };
  }, [myClasses, user]);

  const filterTabs: TabItem<ClassFilter>[] = useMemo(
    () => [
      { id: "all", label: "Tất cả", count: counts.all },
      { id: "owned", label: "Của tôi", count: counts.owned },
      { id: "joined", label: "Đã tham gia", count: counts.joined },
      ...(counts.pending > 0
        ? [{ id: "pending" as const, label: "Chờ duyệt", count: counts.pending }]
        : []),
    ],
    [counts],
  );

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myClasses.filter((item) => {
      if (filter === "owned" && !(user?.id && String(user.id) === String(item.owner_user_id))) {
        return false;
      }
      if (filter === "joined" && item.status !== ClassStatus.JOINED) return false;
      if (filter === "pending" && item.status !== ClassStatus.PENDING_REQUEST) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.code || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q)
      );
    });
  }, [myClasses, filter, searchQuery, user]);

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

  const openCreateModal = () =>
    window.dispatchEvent(new Event("openCreateClassModal"));
  const openJoinModal = () =>
    window.dispatchEvent(new Event("openJoinClassModal"));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lớp học của tôi"
        description={
          !isLoading && myClasses.length > 0
            ? `${counts.joined} đã tham gia${counts.pending > 0 ? ` · ${counts.pending} đang chờ duyệt` : ""}.`
            : "Quản lý và truy cập nhanh các không gian lớp học của bạn."
        }
        actions={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={openJoinModal}
              leftIcon={<Icons.LogIn size={16} />}
            >
              Tham gia bằng mã
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={openCreateModal}
              leftIcon={<Icons.Plus size={16} />}
            >
              Tạo lớp mới
            </Button>
          </>
        }
      />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            items={filterTabs}
            value={filter}
            onChange={setFilter}
            ariaLabel="Lọc danh sách lớp học"
            className="flex-1"
          />

          <div className="flex items-center gap-2 sm:shrink-0">
            <div className="min-w-0 flex-1 sm:w-64 sm:flex-none">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Tìm tên hoặc mã lớp…"
              />
            </div>

            <Tabs
              variant="segmented"
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Chế độ hiển thị lớp học"
              items={[
                { id: "grid", label: <Icons.Grid size={15} /> },
                { id: "list", label: <Icons.List size={15} /> },
              ]}
            />
          </div>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Card key={i} className="space-y-4 p-4">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex items-center justify-between border-t border-hairline pt-3">
                  <Skeleton className="h-7 w-28" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </Card>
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

        {!isLoading && !error && filteredClasses.length > 0 && (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredClasses.map((item) => (
                <GroupCard
                  key={item.id}
                  item={item}
                  viewMode="grid"
                  isAdmin={isOwnerOf(item)}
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
              ))}
            </div>
          ) : (
            <Card>
              <div className="hidden grid-cols-12 gap-4 border-b border-hairline bg-surface-2/70 px-4 py-2.5 text-xs font-medium text-ink-2 md:grid">
                <span className="col-span-5">Lớp học</span>
                <span className="col-span-2">Mã lớp</span>
                <span className="col-span-2">Chế độ</span>
                <span className="col-span-3 text-right">Trưởng nhóm</span>
              </div>
              <div className="divide-y divide-hairline">
                {filteredClasses.map((item) => (
                  <GroupCard
                    key={item.id}
                    item={item}
                    viewMode="list"
                    isAdmin={isOwnerOf(item)}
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
                ))}
              </div>
            </Card>
          )
        )}

        {!isLoading && !error && filteredClasses.length === 0 && (
          <Card>
            <EmptyState
              icon={<Icons.Users size={20} />}
              title={
                myClasses.length === 0
                  ? "Bạn chưa tham gia lớp học nào"
                  : "Không tìm thấy lớp học phù hợp"
              }
              description={
                myClasses.length === 0
                  ? "Tạo lớp mới, nhập mã lớp để tham gia hoặc chọn một lớp gợi ý bên dưới."
                  : "Thử thay đổi bộ lọc hoặc xóa từ khóa tìm kiếm."
              }
              action={
                myClasses.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={openJoinModal}>
                      Tham gia bằng mã
                    </Button>
                    <Button variant="primary" size="sm" onClick={openCreateModal}>
                      Tạo lớp mới
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFilter("all");
                      setSearchQuery("");
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                )
              }
            />
          </Card>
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
              <strong className="font-semibold text-ink">{confirmModal.className}</strong>{" "}
              không? Toàn bộ dữ liệu liên quan sẽ bị xóa vĩnh viễn.
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn rời khỏi lớp{" "}
              <strong className="font-semibold text-ink">{confirmModal.className}</strong>{" "}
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
              size="sm"
              onClick={() => setEditModal((prev) => ({ ...prev, isOpen: false }))}
              disabled={isProcessing}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="edit-class-form"
              variant="primary"
              size="sm"
              isLoading={isProcessing}
              loadingText="Đang lưu…"
            >
              Lưu thay đổi
            </Button>
          </div>
        }
      >
        <form id="edit-class-form" onSubmit={handleSaveEdit} className="space-y-4">
          <FormField label="Tên lớp" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                value={editModal.name}
                onChange={(e) =>
                  setEditModal((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Nhập tên lớp…"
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
