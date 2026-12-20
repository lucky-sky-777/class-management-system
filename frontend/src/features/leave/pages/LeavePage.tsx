import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Badge,
  Button,
  EmptyState,
  Icons,
  SearchField,
  Tabs,
  UICard,
  UISectionHeader,
  type Tone,
} from "@/components/lg";
import { useLeave } from "../hooks/useLeave";
import { LeaveFormModal } from "../components/LeaveFormModal";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import type { LeaveStatus, LeaveRequest } from "../types";
import type { ID } from "@shared/utils/common";
import { Avatar } from "@shared/components/ui/Avatar";

const STATUS_LABELS: Record<LeaveStatus | "ALL", string> = {
  ALL: "Tất cả",
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
};

const STATUS_TONE: Record<LeaveStatus, Tone> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  CANCELLED: "neutral",
};

const LeaveItem: React.FC<{
  leave: LeaveRequest;
  isAdmin: boolean;
  currentUserId: ID;
  onApprove: (id: ID) => void;
  onReject: (id: ID) => void;
  onCancel: (id: ID) => void;
}> = ({ leave, isAdmin, currentUserId, onApprove, onReject, onCancel }) => {
  const canManage = isAdmin && leave.status === "PENDING";
  const canCancel =
    String(leave.userId) === String(currentUserId) && leave.status === "PENDING";
  const displayName = leave.user_display_name || `Thành viên #${leave.userId}`;

  return (
    <div className="flex flex-col justify-between gap-4 p-card-ui transition-colors hover:bg-ink/[0.02] md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={STATUS_TONE[leave.status] ?? "info"}>
            {STATUS_LABELS[leave.status]}
          </Badge>
          <span className="inline-flex items-center gap-1 text-ui-caption tabular-nums text-ink-2">
            <Icons.Clock size={12} />
            {leave.created_at}
          </span>
        </div>

        <h4 className="text-ui-title-3 text-ink">{leave.reason}</h4>

        <div className="flex flex-wrap items-center gap-3 text-ui-subhead text-ink-2">
          <span className="inline-flex items-center gap-1.5 rounded-ui-control bg-surface-2 px-2.5 py-1 tabular-nums text-ink">
            <Icons.Calendar size={14} className="text-ink-2" />
            {new Date(leave.from).toLocaleDateString("vi-VN")} →{" "}
            {new Date(leave.to).toLocaleDateString("vi-VN")}
          </span>

          {leave.proof_url && (
            <a
              href={leave.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent-strong hover:underline"
            >
              <Icons.ArrowUpRight size={14} />
              Xem minh chứng
            </a>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-hairline pt-3 md:flex-col md:items-end md:border-l md:border-t-0 md:pl-5 md:pt-0">
        <div className="flex items-center gap-2">
          <span className="text-ui-callout text-ink">{displayName}</span>
          <Avatar
            name={displayName}
            size="sm"
            shape="circle"
            src={leave.user_avatar_url}
          />
        </div>

        <div className="flex items-center gap-1.5">
          {canManage && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-ui"
                onClick={() => onReject(leave.id)}
                aria-label="Từ chối"
                className="text-danger-text"
              >
                <Icons.X size={18} />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon-ui"
                onClick={() => onApprove(leave.id)}
                aria-label="Phê duyệt"
                className="text-success-text"
              >
                <Icons.Check size={18} />
              </Button>
            </>
          )}
          {canCancel && (
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => onCancel(leave.id)}
            >
              Hủy đơn
            </Button>
          )}
        </div>
      </div>
    </div>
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

  const filteredLeaves = useMemo(() => {
    return leaves.filter((l) => {
      const matchesTab = activeTab === "ALL" || l.status === activeTab;
      const displayName = l.user_display_name || "";
      const matchesSearch =
        l.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
        displayName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [leaves, activeTab, searchTerm]);

  const tabOptions = (Object.keys(STATUS_LABELS) as Array<LeaveStatus | "ALL">).map(
    (tab) => ({ value: tab, label: STATUS_LABELS[tab] }),
  );

  return (
    <div className="mx-auto flex w-full max-w-[64rem] flex-col gap-app-gap">
      <UISectionHeader
        title="Nghỉ phép"
        description="Quản lý và theo dõi các đơn xin nghỉ phép trong lớp."
        action={
          <Button type="button" variant="accent" size="ui" onClick={() => setIsModalOpen(true)}>
            <Icons.Plus size={16} />
            Tạo đơn xin nghỉ
          </Button>
        }
      />

      <UICard padded={false} className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-hairline p-card-ui">
          <div className="overflow-x-auto no-scrollbar">
            <Tabs
              aria-label="Lọc trạng thái đơn"
              size="sm"
              options={tabOptions}
              value={activeTab}
              onChange={(val) => setActiveTab(val as LeaveStatus | "ALL")}
            />
          </div>
          <SearchField
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm theo lý do hoặc tên học sinh..."
          />
        </div>

        {isLoading && leaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-ink-2">
            <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            <p className="text-ui-callout">Đang tải danh sách đơn...</p>
          </div>
        ) : filteredLeaves.length === 0 ? (
          <EmptyState
            icon={<Icons.Inbox size={22} />}
            title="Không tìm thấy đơn nào"
            body="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
            action={
              searchTerm === "" && activeTab === "ALL" ? (
                <Button
                  type="button"
                  variant="accent"
                  size="ui"
                  onClick={() => setIsModalOpen(true)}
                >
                  Gửi đơn đầu tiên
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
                onApprove={approveLeave}
                onReject={rejectLeave}
                onCancel={cancelLeave}
              />
            ))}
          </div>
        )}
      </UICard>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-ui-control bg-danger/10 px-4 py-3 text-ui-callout text-danger-text"
        >
          <span>{error}</span>
          <Button type="button" variant="secondary" size="xs" onClick={() => fetchLeaves()}>
            Thử lại
          </Button>
        </div>
      )}

      <LeaveFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={submitLeave}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
