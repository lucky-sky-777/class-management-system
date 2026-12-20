import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Icons, SearchField, UICard, UISectionHeader } from "@/components/lg";
import { useLeave } from "../hooks/useLeave";
import { LeaveFormModal } from "../components/LeaveFormModal";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import type { LeaveStatus, LeaveRequest } from "../types";
import type { ID } from "@shared/utils/common";
import {
  Avatar,
  Badge,
  Button,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
  Tabs,
  type BadgeVariant,
  type TabItem,
} from "@shared/components/ui";

const STATUS_LABELS: Record<LeaveStatus | "ALL", string> = {
  ALL: "Tất cả",
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
};

const STATUS_VARIANTS: Record<LeaveStatus, BadgeVariant> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  CANCELLED: "neutral",
};

const dateFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatSafe(value: string, withTime = false): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return withTime ? dateTimeFmt.format(d) : dateFmt.format(d);
}

const LeaveItem: React.FC<{
  leave: LeaveRequest;
  isAdmin: boolean;
  currentUserId: ID;
  isBusy: boolean;
  onAction: (id: ID, action: "approve" | "reject" | "cancel") => void;
}> = ({ leave, isAdmin, currentUserId, isBusy, onAction }) => {
  const canManage = isAdmin && leave.status === "PENDING";
  const canCancel =
    String(leave.userId) === String(currentUserId) && leave.status === "PENDING";
  const displayName = leave.user_display_name || `Thành viên #${leave.userId}`;

  return (
    <article className="flex flex-col justify-between gap-4 p-card-ui transition-colors duration-fast hover:bg-ink/[0.025] md:flex-row md:items-center">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={STATUS_VARIANTS[leave.status] ?? "info"} dot>
            {STATUS_LABELS[leave.status]}
          </Badge>
          <span className="inline-flex items-center gap-1 text-ui-caption tabular-nums text-ink-2">
            <Icons.Clock size={12} />
            {formatSafe(leave.created_at, true)}
          </span>
        </div>

        <h3 className="break-words text-ui-headline text-ink">{leave.reason}</h3>

        <div className="flex flex-wrap items-center gap-3 text-ui-caption text-ink-2">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Icons.Calendar size={14} />
            <span>
              {formatSafe(leave.from)} → {formatSafe(leave.to)}
            </span>
          </span>

          {leave.proof_url && (
            <a // lg-audit-ignore: external proof URL
              href={leave.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent-strong hover:underline"
            >
              <Icons.ArrowUpRight size={13} />
              <span>Xem minh chứng</span>
            </a>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-hairline pt-3 md:min-w-44 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-5">
        <div className="flex min-w-0 items-center gap-2.5 md:flex-row-reverse">
          <Avatar
            name={displayName}
            size="sm"
            src={leave.user_avatar_url ?? undefined}
          />
          <span className="max-w-36 truncate text-ui-callout text-ink">
            {displayName}
          </span>
        </div>

        {(canManage || canCancel) && (
          <div className="flex shrink-0 items-center gap-1">
            {canManage && (
              <>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(leave.id, "reject")}
                  aria-label={`Từ chối đơn của ${displayName}`}
                  title="Từ chối"
                  className="lg-toolbar__btn lg-hit text-danger-text disabled:opacity-40"
                >
                  <Icons.X size={18} />
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(leave.id, "approve")}
                  aria-label={`Phê duyệt đơn của ${displayName}`}
                  title="Phê duyệt"
                  className="lg-toolbar__btn lg-hit text-success-text disabled:opacity-40"
                >
                  <Icons.Check size={18} />
                </button>
              </>
            )}
            {canCancel && (
              <Button
                variant="outline"
                size="xs"
                disabled={isBusy}
                onClick={() => onAction(leave.id, "cancel")}
                leftIcon={<Icons.ArrowUturnLeft size={13} />}
              >
                Hủy đơn
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const LeavePage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const numericClassId = Number(classId);

  const {
    leaves,
    isLoading,
    isSubmitting,
    error,
    submitLeave,
    fetchLeaves,
    approveLeave,
    rejectLeave,
    cancelLeave,
  } = useLeave(numericClassId);

  const { user } = useAuth();
  const { myRole } = useMembers(classId || "", user?.id);
  const isAdmin = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const [activeTab, setActiveTab] = useState<LeaveStatus | "ALL">("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    id: ID;
    action: "approve" | "reject" | "cancel";
  } | null>(null);
  const [busyId, setBusyId] = useState<ID | null>(null);

  const tabs: TabItem<LeaveStatus | "ALL">[] = useMemo(
    () =>
      (Object.keys(STATUS_LABELS) as Array<LeaveStatus | "ALL">).map((id) => ({
        id,
        label: STATUS_LABELS[id],
        count:
          id === "ALL"
            ? leaves.length
            : leaves.filter((l) => l.status === id).length,
      })),
    [leaves],
  );

  const filteredLeaves = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leaves.filter((l) => {
      if (activeTab !== "ALL" && l.status !== activeTab) return false;
      if (!q) return true;
      const displayName = (l.user_display_name || "").toLowerCase();
      return l.reason.toLowerCase().includes(q) || displayName.includes(q);
    });
  }, [leaves, activeTab, searchTerm]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setBusyId(pendingAction.id);
    try {
      if (pendingAction.action === "approve") await approveLeave(pendingAction.id);
      else if (pendingAction.action === "reject") await rejectLeave(pendingAction.id);
      else await cancelLeave(pendingAction.id);
      setPendingAction(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <UISectionHeader
        title="Nghỉ phép"
        description="Quản lý và theo dõi các đơn xin nghỉ phép trong lớp học."
        action={
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Icons.Document size={16} />}
          >
            Tạo đơn xin nghỉ
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={fetchLeaves} />}

      <UICard padded={false} className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-hairline p-4 lg:flex-row lg:items-center">
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Lọc trạng thái đơn xin nghỉ"
          />

          <div className="w-full lg:w-72">
            <SearchField
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Tìm theo lý do hoặc tên…"
            />
          </div>
        </div>

        {isLoading && leaves.length === 0 ? (
          <LoadingState size="lg" label="Đang tải danh sách đơn…" />
        ) : filteredLeaves.length === 0 ? (
          <EmptyState
            icon={<Icons.Inbox size={22} />}
            title="Không tìm thấy đơn nào"
            description="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
            action={
              searchTerm === "" && activeTab === "ALL" ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsModalOpen(true)}
                >
                  Tạo đơn xin nghỉ
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="divide-y divide-hairline">
            {filteredLeaves.map((leave) => (
              <LeaveItem
                key={leave.id}
                leave={leave}
                isAdmin={isAdmin}
                currentUserId={user?.id || 0}
                isBusy={busyId === leave.id}
                onAction={(id, action) => setPendingAction({ id, action })}
              />
            ))}
          </div>
        )}
      </UICard>

      <LeaveFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={submitLeave}
        isSubmitting={isSubmitting}
      />

      <ConfirmModal
        isOpen={Boolean(pendingAction)}
        onClose={() => !busyId && setPendingAction(null)}
        onConfirm={handleConfirmAction}
        isLoading={Boolean(busyId)}
        variant={pendingAction?.action === "approve" ? "primary" : "danger"}
        title={
          pendingAction?.action === "approve"
            ? "Phê duyệt đơn xin nghỉ?"
            : pendingAction?.action === "reject"
              ? "Từ chối đơn xin nghỉ?"
              : "Hủy đơn xin nghỉ?"
        }
        description={
          pendingAction?.action === "approve"
            ? "Đơn sau khi duyệt sẽ được ghi nhận vào điểm danh của lớp."
            : pendingAction?.action === "reject"
              ? "Bạn có chắc chắn muốn từ chối đơn xin nghỉ này không?"
              : "Bạn có chắc chắn muốn hủy đơn xin nghỉ đã gửi không?"
        }
        confirmText={
          pendingAction?.action === "approve"
            ? "Phê duyệt"
            : pendingAction?.action === "reject"
              ? "Từ chối"
              : "Hủy đơn"
        }
      />
    </div>
  );
};
