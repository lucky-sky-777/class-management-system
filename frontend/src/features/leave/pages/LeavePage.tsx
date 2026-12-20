import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Calendar,
  Clock,
  RotateCcw,
  ExternalLink,
  Search,
  Check,
  X,
  Inbox,
  FileText,
} from "lucide-react";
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
  Input,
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
    <article className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/40 transition-[background-color] duration-140">
      <div className="space-y-3 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={STATUS_VARIANTS[leave.status] ?? "info"} dot>
            {STATUS_LABELS[leave.status]}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-3)] tabular-nums">
            <Clock className="w-3 h-3" aria-hidden="true" />
            {formatSafe(leave.created_at, true)}
          </span>
        </div>

        <h3 className="text-base font-semibold text-[var(--ink-1)] leading-snug break-words">
          {leave.reason}
        </h3>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[var(--ink-2)]">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[var(--ink-3)]" aria-hidden="true" />
            <span className="font-medium text-[var(--ink-1)]">
              {formatSafe(leave.from)} → {formatSafe(leave.to)}
            </span>
          </span>

          {leave.proof_url && (
            <a
              href={leave.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--primary)] font-semibold hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xem minh chứng</span>
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-[var(--rule)] pt-3 md:pt-0 md:pl-5 shrink-0 md:min-w-[180px]">
        <div className="flex items-center gap-2.5 min-w-0 md:flex-row-reverse">
          <Avatar
            name={displayName}
            size="sm"
            src={leave.user_avatar_url ?? undefined}
          />
          <span className="text-sm font-semibold text-[var(--ink-1)] truncate max-w-[140px]">
            {displayName}
          </span>
        </div>

        {(canManage || canCancel) && (
          <div className="flex items-center gap-1.5 shrink-0">
            {canManage && (
              <>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(leave.id, "reject")}
                  aria-label={`Từ chối đơn của ${displayName}`}
                  title="Từ chối"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] hover:brightness-95 transition-[filter] duration-140 disabled:opacity-50"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(leave.id, "approve")}
                  aria-label={`Phê duyệt đơn của ${displayName}`}
                  title="Phê duyệt"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--green-fill)] border border-[var(--green-border)] text-[var(--green-text)] hover:brightness-95 transition-[filter] duration-140 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}
            {canCancel && (
              <Button
                variant="outline"
                size="xs"
                disabled={isBusy}
                onClick={() => onAction(leave.id, "cancel")}
                leftIcon={<RotateCcw className="w-3 h-3" aria-hidden="true" />}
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
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-4 border-b border-[var(--rule)]">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Nghỉ phép
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1">
            Quản lý và theo dõi các đơn xin nghỉ phép trong lớp học.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          leftIcon={<FileText className="w-4 h-4" aria-hidden="true" />}
        >
          Tạo đơn xin nghỉ
        </Button>
      </div>

      {error && <ErrorState message={error} onRetry={fetchLeaves} />}

      <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="p-4 border-b border-[var(--rule)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            variant="pill"
            ariaLabel="Lọc trạng thái đơn xin nghỉ"
          />

          <div className="w-full lg:w-72">
            <Input
              type="search"
              value={searchTerm}
              aria-label="Tìm đơn xin nghỉ"
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo lý do hoặc tên…"
              leftIcon={<Search className="w-4 h-4" />}
              className="[&::-webkit-search-cancel-button]:hidden"
              rightElement={
                searchTerm ? (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="p-0.5 rounded-full text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                ) : null
              }
            />
          </div>
        </div>

        {isLoading && leaves.length === 0 ? (
          <LoadingState size="lg" label="Đang tải danh sách đơn…" />
        ) : filteredLeaves.length === 0 ? (
          <EmptyState
            icon={<Inbox size={22} />}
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
            className="border-0 py-14"
          />
        ) : (
          <div className="divide-y divide-[var(--rule)]">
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
      </div>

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
