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
import { Avatar } from "@shared/components/ui/Avatar";
import { Badge, type BadgeTone } from "@shared/components/ui/Badge";
import { Button } from "@shared/components/ui/Button";
import { SegmentedTabs, type TabOption } from "@shared/components/ui/Tabs";
import { EmptyState, ErrorState, LoadingPanel } from "@shared/components/ui/States";

const STATUS_LABELS: Record<LeaveStatus | "ALL", string> = {
  ALL: "Tất cả",
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
};

const STATUS_TONE: Record<LeaveStatus, BadgeTone> = {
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
    String(leave.userId) === String(currentUserId) &&
    leave.status === "PENDING";
  const displayName = leave.user_display_name || `Thành viên #${leave.userId}`;

  return (
    <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-2.5 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone={STATUS_TONE[leave.status] ?? "neutral"}>
            {STATUS_LABELS[leave.status]}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--ink-3)] tabular-nums">
            <Clock size={12} aria-hidden="true" />
            {leave.created_at}
          </span>
        </div>

        <h3 className="text-[15px] font-medium text-[var(--ink-1)] leading-snug break-words">
          {leave.reason}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--ink-2)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
            {new Date(leave.from).toLocaleDateString("vi-VN")} →{" "}
            {new Date(leave.to).toLocaleDateString("vi-VN")}
          </span>

          {leave.proof_url ? (
            <a
              href={leave.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--primary-text)] font-medium hover:underline"
            >
              <ExternalLink size={12} aria-hidden="true" />
              Xem minh chứng
            </a>
          ) : null}
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-[var(--rule)] pt-3 md:pt-0 md:pl-5 shrink-0 min-w-[160px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[13px] font-medium text-[var(--ink-1)] truncate max-w-[140px]">
            {displayName}
          </span>
          <Avatar name={displayName} size="sm" src={leave.user_avatar_url} />
        </div>

        <div className="flex items-center gap-1.5">
          {canManage ? (
            <>
              <button
                type="button"
                onClick={() => onReject(leave.id)}
                aria-label={`Từ chối đơn của ${displayName}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--red-text)] hover:bg-[var(--red-fill)] border border-transparent hover:border-[var(--red-border)] transition-colors"
              >
                <X size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onApprove(leave.id)}
                aria-label={`Phê duyệt đơn của ${displayName}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--green-text)] hover:bg-[var(--green-fill)] border border-transparent hover:border-[var(--green-border)] transition-colors"
              >
                <Check size={16} aria-hidden="true" />
              </button>
            </>
          ) : null}
          {canCancel ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={() => onCancel(leave.id)}
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Hủy đơn</span>
            </Button>
          ) : null}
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

  const tabs: TabOption<LeaveStatus | "ALL">[] = (
    Object.keys(STATUS_LABELS) as Array<LeaveStatus | "ALL">
  ).map((id) => ({ id, label: STATUS_LABELS[id] }));

  const filteredLeaves = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return leaves.filter((l) => {
      const matchesTab = activeTab === "ALL" || l.status === activeTab;
      const displayName = l.user_display_name || "";
      const matchesSearch =
        l.reason.toLowerCase().includes(q) ||
        displayName.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [leaves, activeTab, searchTerm]);

  return (
    <div className="space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
            Nghỉ phép
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Quản lý và theo dõi các đơn xin nghỉ phép trong lớp
          </p>
        </div>
        <Button variant="accent" size="sm" onClick={() => setIsModalOpen(true)}>
          <FileText size={14} aria-hidden="true" />
          <span>Tạo đơn xin nghỉ</span>
        </Button>
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void fetchLeaves()} />
      ) : null}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SegmentedTabs
          ariaLabel="Lọc đơn nghỉ phép theo trạng thái"
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
        />

        <div className="relative sm:w-72">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Tìm đơn xin nghỉ phép"
            placeholder="Tìm lý do hoặc tên…"
            className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--rule-md)] focus:border-[var(--primary-text)] text-base sm:text-sm rounded-full pl-9 pr-4 outline-none text-[var(--ink-1)] placeholder:text-[var(--ink-4)] transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl overflow-hidden">
        {isLoading && leaves.length === 0 ? (
          <LoadingPanel label="Đang tải danh sách đơn…" />
        ) : filteredLeaves.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Inbox size={20} aria-hidden="true" />}
              title="Không tìm thấy đơn nào"
              description="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
              className="border-0 py-10"
              actionLabel={
                searchTerm === "" && activeTab === "ALL"
                  ? "Gửi đơn đầu tiên"
                  : undefined
              }
              onAction={
                searchTerm === "" && activeTab === "ALL"
                  ? () => setIsModalOpen(true)
                  : undefined
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-[var(--rule)]">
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
      </div>

      <LeaveFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={submitLeave}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
