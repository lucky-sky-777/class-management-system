import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Calendar,
  Clock,
  XCircle,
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
import { Button } from "@shared/components/Button";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { EmptyState } from "@shared/components/ui/EmptyState";

const STATUS_LABELS: Record<LeaveStatus | "ALL", string> = {
  ALL: "Tất cả đơn",
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
};

const LeaveItem: React.FC<{
  leave: LeaveRequest;
  isAdmin: boolean;
  currentUserId: ID;
  onApprove: (id: ID) => void;
  onReject: (id: ID) => void;
  onCancel: (id: ID) => void;
}> = ({ leave, isAdmin, currentUserId, onApprove, onReject, onCancel }) => {
  const getStatusStyles = (status: LeaveStatus) => {
    switch (status) {
      case "PENDING":
        return "pill-amber";
      case "APPROVED":
        return "pill-green";
      case "REJECTED":
        return "pill-red";
      case "CANCELLED":
        return "bg-[var(--bg-surface-2)] text-[var(--ink-3)] border-[var(--rule)]";
      default:
        return "pill-blue";
    }
  };

  const canManage = isAdmin && leave.status === "PENDING";
  const canCancel =
    String(leave.userId) === String(currentUserId) &&
    leave.status === "PENDING";
  const displayName =
    leave.user_display_name || `Thành viên #${leave.userId}`;

  return (
    <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/50 transition-colors">
      <div className="space-y-3 flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`pill ${getStatusStyles(leave.status)}`}>
            <span className="pill-dot" />
            {STATUS_LABELS[leave.status]}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--ink-3)] tabular-nums">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {leave.created_at}
          </span>
        </div>

        <h3 className="text-base font-sans font-semibold text-[var(--ink-1)] leading-snug break-words">
          {leave.reason}
        </h3>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[var(--ink-2)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] tabular-nums">
            <Calendar
              className="w-4 h-4 text-[var(--ink-3)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-medium text-[var(--ink-1)]">
              {new Date(leave.from).toLocaleDateString("vi-VN")}
              <span className="mx-2 text-[var(--ink-3)]">→</span>
              {new Date(leave.to).toLocaleDateString("vi-VN")}
            </span>
          </div>

          {leave.proof_url && (
            <a
              href={leave.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--primary-text)] font-semibold hover:underline py-1"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Xem minh chứng
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-[var(--rule)] pt-3 md:pt-0 md:pl-5 min-w-[160px] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-sm font-medium text-[var(--ink-1)] truncate">
            {displayName}
          </span>
          <Avatar
            name={displayName}
            size="sm"
            shape="circle"
            src={leave.user_avatar_url}
          />
        </div>

        <div className="flex items-center gap-2">
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onReject(leave.id)}
                aria-label={`Từ chối đơn của ${displayName}`}
                className="p-2 text-[var(--red-text)] bg-[var(--red-fill)] border border-[var(--red-border)] rounded-[var(--r-md)] hover:opacity-85 transition-opacity min-w-[36px] min-h-[36px] flex items-center justify-center"
                title="Từ chối"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onApprove(leave.id)}
                aria-label={`Phê duyệt đơn của ${displayName}`}
                className="p-2 text-[var(--green-text)] bg-[var(--green-fill)] border border-[var(--green-border)] rounded-[var(--r-md)] hover:opacity-85 transition-opacity min-w-[36px] min-h-[36px] flex items-center justify-center"
                title="Phê duyệt"
              >
                <Check className="w-4 h-4" />
              </button>
            </>
          )}
          {canCancel && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onCancel(leave.id)}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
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

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)]">
            Nghỉ phép
          </h1>
          <p className="text-sm text-[var(--ink-2)] mt-1">
            Quản lý và theo dõi các đơn xin nghỉ phép trong lớp
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          leftIcon={<FileText className="w-4 h-4" />}
        >
          Tạo đơn xin nghỉ
        </Button>
      </div>

      {/* Filter & Search Card */}
      <div className="card">
        <div className="p-4 border-b border-[var(--rule)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Lọc trạng thái đơn"
            className="flex overflow-x-auto no-scrollbar gap-1 p-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] shrink-0"
          >
            {(Object.keys(STATUS_LABELS) as Array<LeaveStatus | "ALL">).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[var(--r-md)] transition-colors whitespace-nowrap ${
                    activeTab === tab
                      ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                  }`}
                >
                  {STATUS_LABELS[tab]}
                </button>
              ),
            )}
          </div>

          <div className="w-full md:w-64">
            <label htmlFor="leave-search" className="sr-only">
              Tìm theo lý do hoặc tên học sinh
            </label>
            <div className="input-field h-9">
              <Search
                className="w-4 h-4 text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <input
                id="leave-search"
                type="text"
                placeholder="Tìm lý do hoặc tên…"
                className="text-xs py-1.5"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div>
          {isLoading && leaves.length === 0 ? (
            <PageLoader label="Đang tải danh sách đơn…" minHeight="min-h-[260px]" />
          ) : filteredLeaves.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Inbox className="w-5 h-5" />}
                title="Không tìm thấy đơn nào"
                description="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
                action={
                  searchTerm === "" && activeTab === "ALL" ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setIsModalOpen(true)}
                    >
                      Gửi đơn đầu tiên
                    </Button>
                  ) : undefined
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
      </div>

      {error && (
        <div
          role="alert"
          className="alert alert-danger items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => fetchLeaves()}>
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
