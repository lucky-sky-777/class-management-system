import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { classDocumentsPath } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { useHome } from "@features/home/hooks/useHome";
import { useSuggestedClasses } from "@features/home/hooks/useSuggestedClasses";
import { useAuth } from "@features/auth";
import { useToastStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { Switch } from "@/components/lg";
import { homeAPI } from "@features/home/api";
import type { ClassItems, ClassSuggestion } from "@features/home/types";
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
import { CreateClassModal } from "@/features/home/components/CreateClassModal";
import { JoinClassModal } from "@/features/home/components/JoinClassModal";

type ClassFilterKey = "ALL" | "JOINED" | "OWNED" | "PENDING";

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
  const [filterTab, setFilterTab] = useState<ClassFilterKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showAll, setShowAll] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);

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
    ai?: boolean;
  }>({ isOpen: false, classId: null, name: "", description: "" });

  const [isProcessing, setIsProcessing] = useState(false);

  const isOwnerOf = (item: ClassItems) =>
    Boolean(
      user?.id &&
        item.owner_user_id &&
        String(user.id) === String(item.owner_user_id),
    );

  const filterTabs: TabItem<ClassFilterKey>[] = useMemo(
    () => [
      { id: "ALL", label: "Tất cả", count: myClasses.length },
      {
        id: "JOINED",
        label: "Đang tham gia",
        count: myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
      },
      {
        id: "OWNED",
        label: "Tôi quản lý",
        count: myClasses.filter(
          (c) =>
            user?.id &&
            c.owner_user_id &&
            String(user.id) === String(c.owner_user_id),
        ).length,
      },
      {
        id: "PENDING",
        label: "Chờ duyệt",
        count: myClasses.filter((c) => c.status === ClassStatus.PENDING_REQUEST)
          .length,
      },
    ],
    [myClasses, user],
  );

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myClasses.filter((item) => {
      if (filterTab === "JOINED" && item.status !== ClassStatus.JOINED) return false;
      if (filterTab === "PENDING" && item.status !== ClassStatus.PENDING_REQUEST)
        return false;
      if (
        filterTab === "OWNED" &&
        !(
          user?.id &&
          item.owner_user_id &&
          String(user.id) === String(item.owner_user_id)
        )
      )
        return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code?.toLowerCase().includes(q) ||
        Boolean(item.description?.toLowerCase().includes(q))
      );
    });
  }, [myClasses, filterTab, searchQuery, user]);

  const showClasses =
    showAll || searchQuery.trim() !== "" ? filteredClasses : filteredClasses.slice(0, 9);

  const handleJoinSuggested = async (item: ClassSuggestion) => {
    try {
      if ("request_token" in item) await homeAPI.requestSuggestedJoin(item.request_token);
      else await joinClassMutation(item.code);
      removeSuggestedClass(item);
      refresh();
      showToast("Đã gửi yêu cầu tham gia nhóm học.", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        extractErrorMessage(err, "Không thể tham gia nhóm này."),
        ToastType.ERROR,
      );
    }
  };

  const handleEdit = (item: ClassItems) => {
    setEditModal({
      isOpen: true,
      classId: item.id,
      name: item.name,
      description: item.description || "",
      ai: isOwnerOf(item) ? item.external_ai_enabled : undefined,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        external_ai_enabled: editModal.ai,
      });
      setEditModal({ isOpen: false, classId: null, name: "", description: "" });
      showToast("Cập nhật thông tin nhóm thành công.", ToastType.SUCCESS);
    } catch (err: unknown) {
      showToast(
        extractErrorMessage(err, "Không thể cập nhật thông tin nhóm."),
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
        showToast("Đã xóa nhóm học.", ToastType.SUCCESS);
      } else {
        await leaveClassMutation(confirmModal.classId);
        showToast("Đã rời khỏi nhóm học.", ToastType.SUCCESS);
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
      navigate(classDocumentsPath(item.id));
      return;
    }
    showToast(
      "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
      ToastType.WARNING,
    );
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <PageHeader
        title="Nhóm học"
        description="Quản lý các nhóm học của bạn, chia sẻ tài liệu và kết nối cùng thành viên."
        actions={
          <div className="flex w-full shrink-0 items-center gap-2 sm:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsJoinOpen(true)}
              leftIcon={<Icons.LogIn size={15} />}
              className="flex-1"
            >
              Tham gia
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateOpen(true)}
              leftIcon={<Icons.Plus size={15} />}
              className="flex-1"
            >
              Tạo nhóm
            </Button>
          </div>
        }
      />

      {/* Filters & controls */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <Tabs
            items={filterTabs}
            value={filterTab}
            onChange={(next) => {
              setFilterTab(next);
              setShowAll(false);
            }}
            ariaLabel="Lọc danh sách nhóm học"
          />

          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1 md:w-64">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Tìm tên hoặc mã nhóm…"
              />
            </div>

            <Tabs
              variant="segmented"
              ariaLabel="Chế độ hiển thị nhóm học"
              value={viewMode}
              onChange={setViewMode}
              items={[
                { id: "grid", label: "", icon: <Icons.Grid size={15} />, ariaLabel: "Chế độ lưới" },
                { id: "list", label: "", icon: <Icons.List size={15} />, ariaLabel: "Chế độ danh sách" },
              ]}
            />
          </div>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Card key={i} padded className="space-y-4">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex items-center justify-between pt-3">
                  <Skeleton className="h-7 w-28" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && error && (
          <ErrorState
            title="Không thể tải danh sách nhóm học"
            message={error}
            onRetry={refresh}
          />
        )}

        {!isLoading && !error && filteredClasses.length > 0 && (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {showClasses.map((item) => (
                  <GroupCard
                    key={item.id}
                    item={item}
                    viewMode="grid"
                    isAdmin={item.my_role === "CLASS_ADMIN" || isOwnerOf(item)}
                    isOwner={Boolean(isOwnerOf(item))}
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
              <Card className="divide-y divide-hairline overflow-hidden">
                {showClasses.map((item) => (
                  <GroupCard
                    key={item.id}
                    item={item}
                    viewMode="list"
                    isAdmin={item.my_role === "CLASS_ADMIN" || isOwnerOf(item)}
                    isOwner={Boolean(isOwnerOf(item))}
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
              </Card>
            )}

            {searchQuery.trim() === "" && filteredClasses.length > 9 && (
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
                    ? "Thu gọn"
                    : `Xem tất cả (${filteredClasses.length})`}
                </Button>
              </div>
            )}
          </>
        )}

        {!isLoading && !error && filteredClasses.length === 0 && (
          <Card>
            <EmptyState
              icon={<Icons.Inbox size={20} />}
              title={
                myClasses.length === 0
                  ? "Bạn chưa tham gia nhóm học nào"
                  : "Không có nhóm học nào khớp bộ lọc"
              }
              description={
                myClasses.length === 0
                  ? "Tạo nhóm học mới, nhập mã tham gia hoặc chọn một nhóm gợi ý bên dưới."
                  : "Thử xóa từ khóa tìm kiếm hoặc chuyển sang tab Tất cả."
              }
              action={
                myClasses.length === 0 ? (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsJoinOpen(true)}
                    >
                      Tham gia bằng mã
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setIsCreateOpen(true)}
                    >
                      Tạo nhóm mới
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setFilterTab("ALL");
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

      <CreateClassModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
      <JoinClassModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onSuccess={() => {
          window.dispatchEvent(new Event("refreshHomeClasses"));
        }}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() =>
          setConfirmModal({ isOpen: false, type: null, classId: null, className: "" })
        }
        onConfirm={handleConfirmAction}
        isLoading={isProcessing}
        variant={confirmModal.type === "delete" ? "danger" : "warning"}
        title={confirmModal.type === "delete" ? "Xóa nhóm học?" : "Rời khỏi nhóm học?"}
        description={
          confirmModal.type === "delete" ? (
            <>
              Bạn có chắc chắn muốn xóa nhóm{" "}
              <strong className="font-semibold text-ink">{confirmModal.className}</strong>{" "}
              không? Toàn bộ dữ liệu liên quan sẽ bị xóa vĩnh viễn.
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn rời khỏi nhóm{" "}
              <strong className="font-semibold text-ink">{confirmModal.className}</strong>{" "}
              không?
            </>
          )
        }
        confirmText={confirmModal.type === "delete" ? "Xóa nhóm" : "Rời nhóm"}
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
        title="Chỉnh sửa thông tin nhóm"
        subtitle="Cập nhật tên và mô tả hiển thị của nhóm học."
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
          {editModal.ai !== undefined && (
            <Switch
              label="Cho phép dùng Gemini"
              description="Khi bật, nội dung tài liệu của nhóm được gửi đến Gemini để lập chỉ mục, tìm kiếm và trả lời câu hỏi. Tắt tính năng này không thu hồi dữ liệu đã gửi."
              checked={editModal.ai}
              onChange={(ai) => setEditModal((prev) => ({ ...prev, ai }))}
            />
          )}
        </form>
      </Modal>
    </div>
  );
};
