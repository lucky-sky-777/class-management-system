import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@/components/lg";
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
  MetricStrip,
  PageHeader,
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

const LeaveRow: React.FC<{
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
    <tr>
      <td className="py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar
            name={displayName}
            size="sm"
            src={leave.user_avatar_url ?? undefined}
          />
          <div className="min-w-0">
            <p className="max-w-40 truncate text-ui-headline text-ink">
              {displayName}
            </p>
            <p className="text-ui-caption tabular-nums text-ink-3">
              {formatSafe(leave.created_at, true)}
            </p>
          </div>
        </div>
      </td>

      <td className="max-w-sm py-3 whitespace-normal">
        <p className="break-words text-ui-body text-ink">{leave.reason}</p>
        {leave.proof_url && (
          <a // lg-audit-ignore: external proof URL
            href={leave.proof_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex items-center gap-1 text-ui-caption font-medium text-accent-strong hover:underline"
          >
            <Icons.ArrowUpRight size={12} />
            <span>Xem minh chứng</span>
          </a>
        )}
      </td>

      <td className="hidden whitespace-nowrap tabular-nums text-ui-callout text-ink-2 md:table-cell">
        {formatSafe(leave.from)} → {formatSafe(leave.to)}
      </td>

      <td>
        <Badge variant={STATUS_VARIANTS[leave.status] ?? "info"} dot>
          {STATUS_LABELS[leave.status]}
        </Badge>
      </td>

      <td data-align="end">
        <div className="inline-flex items-center justify-end gap-1.5">
          {canManage && (
            <>
              <Button
                variant="outline"
                size="xs"
                disabled={isBusy}
                onClick={() => onAction(leave.id, "reject")}
                aria-label={`Từ chối đơn của ${displayName}`}
              >
                Từ chối
              </Button>
              <Button
                variant="primary"
                size="xs"
                disabled={isBusy}
                onClick={() => onAction(leave.id, "approve")}
                aria-label={`Phê duyệt đơn của ${displayName}`}
              >
                Duyệt
              </Button>
            </>
          )}
          {canCancel && (
            <Button
              variant="outline"
              size="xs"
              disabled={isBusy}
              onClick={() => onAction(leave.id, "cancel")}
            >
              Hủy đơn
            </Button>
          )}
        </div>
      </td>
    </tr>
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

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const l of leaves) {
      if (l.status === "PENDING") pending += 1;
      else if (l.status === "APPROVED") approved += 1;
      else if (l.status === "REJECTED") rejected += 1;
    }
    return { total: leaves.length, pending, approved, rejected };
  }, [leaves]);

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
    <div className="space-y-5">
      <PageHeader
        headingAs="h2"
        title="Nghỉ phép"
        description="Gửi đơn xin nghỉ phép, xét duyệt và tự động đồng bộ vào điểm danh."
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Icons.Plus size={15} />}
          >
            Tạo đơn xin nghỉ
          </Button>
        }
      />

      <MetricStrip
        items={[
          {
            id: "all",
            label: "Tổng số đơn",
            value: counts.total,
            onClick: () => setActiveTab("ALL"),
            active: activeTab === "ALL",
          },
          {
            id: "pending",
            label: "Chờ duyệt",
            value: counts.pending,
            tone: counts.pending > 0 ? "warning" : "default",
            onClick: () => setActiveTab("PENDING"),
            active: activeTab === "PENDING",
          },
          {
            id: "approved",
            label: "Đã duyệt",
            value: counts.approved,
            tone: "success",
            onClick: () => setActiveTab("APPROVED"),
            active: activeTab === "APPROVED",
          },
          {
            id: "rejected",
            label: "Từ chối",
            value: counts.rejected,
            tone: counts.rejected > 0 ? "danger" : "default",
            onClick: () => setActiveTab("REJECTED"),
            active: activeTab === "REJECTED",
          },
        ]}
      />

      {error && <ErrorState message={error} onRetry={fetchLeaves} />}

      <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
        <div className="flex flex-col justify-between gap-3 border-b border-hairline px-4 pt-2 lg:flex-row lg:items-center lg:pt-0">
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Lọc trạng thái đơn xin nghỉ"
            className="border-b-0"
          />

          <div className="w-full pb-3 lg:w-64 lg:py-2">
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo lý do hoặc tên…"
              aria-label="Tìm kiếm đơn xin nghỉ"
              leftIcon={<Icons.Search size={15} />}
            />
          </div>
        </div>

        {isLoading && leaves.length === 0 ? (
          <LoadingState size="lg" label="Đang tải danh sách đơn…" />
        ) : filteredLeaves.length === 0 ? (
          <EmptyState
            icon={<Icons.Inbox size={22} />}
            title="Không tìm thấy đơn nào"
            description="Hãy thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm."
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
          <div className="lg-table__scroll">
            <table className="lg-table">
              <thead>
                <tr>
                  <th scope="col">Người gửi</th>
                  <th scope="col">Lý do & Minh chứng</th>
                  <th scope="col" className="hidden md:table-cell">
                    Thời gian nghỉ
                  </th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col" data-align="end">
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <LeaveRow
                    key={leave.id}
                    leave={leave}
                    isAdmin={isAdmin}
                    currentUserId={user?.id || 0}
                    isBusy={busyId === leave.id}
                    onAction={(id, action) => setPendingAction({ id, action })}
                  />
                ))}
              </tbody>
            </table>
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
