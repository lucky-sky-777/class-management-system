import React, { useEffect, useState } from "react";
import type { Activity } from "@features/activity/types";
import {
  Calendar,
  MapPin,
  Star,
  Award,
  Pencil,
  Trash2,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@features/auth";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@shared/domain/enums";
import { Button } from "@shared/components/Button";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";

interface ActivityCardProps {
  activity: Activity;
  myRole: string;
  onEdit: (activity: Activity) => void;
  onDelete: (id: number) => void;
  onViewRegistrations: (activity: Activity) => void;
}

const formatDate = (iso: string | null) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const ActivityCard: React.FC<ActivityCardProps> = ({
  activity,
  myRole,
  onEdit,
  onDelete,
  onViewRegistrations,
}) => {
  const { user } = useAuth();
  const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const {
    registrations,
    fetchRegistrations,
    register,
    cancel,
    submitProof,
    cancelProof,
  } = useRegistrations(activity.classId);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showProofInput, setShowProofInput] = useState(false);
  const [proofUrl, setProofUrl] = useState("");
  const [confirmAction, setConfirmAction] = useState<
    "cancel-reg" | "remove-proof" | null
  >(null);

  useEffect(() => {
    if (activity.id != null && !isAdminOrOwner) {
      fetchRegistrations(activity.id);
    }
  }, [activity.id, fetchRegistrations, isAdminOrOwner]);

  const myReg = (() => {
    const userRegs = registrations.filter(
      (r) => r.creatorUserId === user?.id,
    );
    if (userRegs.length === 0) return undefined;
    const latest = userRegs.reduce(
      (prev, curr) => (Number(curr.id) > Number(prev.id) ? curr : prev),
      userRegs[0],
    );
    if (latest.status === ActivityRegistrationStatus.CANCELLED) {
      return undefined;
    }
    return latest;
  })();

  const handleRegister = async () => {
    if (isActionLoading) return;
    setIsActionLoading(true);
    try {
      await register(activity.id);
    } finally {
      setIsActionLoading(false);
    }
  };

  const executeCancel = async () => {
    if (!myReg || isActionLoading) return;
    setIsActionLoading(true);
    try {
      await cancel(myReg.id);
    } finally {
      setIsActionLoading(false);
      setConfirmAction(null);
    }
  };

  const handleSaveProof = async () => {
    if (!myReg || isActionLoading || !proofUrl.trim()) return;
    setIsActionLoading(true);
    try {
      await submitProof(myReg.id, activity.id, proofUrl.trim());
      setShowProofInput(false);
      setProofUrl("");
    } finally {
      setIsActionLoading(false);
    }
  };

  const executeRemoveProof = async () => {
    if (!myReg || isActionLoading) return;
    setIsActionLoading(true);
    try {
      await cancelProof(myReg.id, activity.id);
    } finally {
      setIsActionLoading(false);
      setConfirmAction(null);
    }
  };

  const renderRegistrationStatus = () => {
    if (isAdminOrOwner) return null;

    if (myReg) {
      switch (myReg.status) {
        case ActivityRegistrationStatus.APPROVED:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <span className="pill pill-green">
                <span className="pill-dot" />
                Đã duyệt tham gia
              </span>
              {myReg.proofUrl && (
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[var(--primary-text)] hover:underline font-medium inline-flex items-center gap-0.5"
                >
                  Xem minh chứng
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              )}
            </div>
          );
        case ActivityRegistrationStatus.REJECTED:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <span className="pill pill-red">
                <span className="pill-dot" />
                Từ chối tham gia
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRegister}
                isLoading={isActionLoading}
                leftIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
              >
                Đăng ký lại
              </Button>
            </div>
          );
        case ActivityRegistrationStatus.PENDING:
        default:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <div className="flex items-center gap-2 flex-wrap justify-end">
                <span className="pill pill-amber">
                  <span className="pill-dot" />
                  Chờ phê duyệt
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmAction("cancel-reg")}
                  disabled={isActionLoading}
                  className="text-xs text-[var(--red-text)] hover:underline inline-flex items-center gap-1 disabled:opacity-50 font-medium"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  Hủy đăng ký
                </button>
              </div>
              <div className="text-xs flex items-center gap-2">
                {myReg.proofUrl ? (
                  <>
                    <a
                      href={myReg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary-text)] hover:underline font-medium inline-flex items-center gap-0.5"
                    >
                      Xem minh chứng
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                    <span className="text-[var(--ink-4)]" aria-hidden="true">
                      |
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmAction("remove-proof")}
                      className="text-[var(--red-text)] hover:underline font-medium"
                      disabled={isActionLoading}
                    >
                      Xóa minh chứng
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput(true)}
                    className="text-[var(--primary-text)] font-semibold hover:underline"
                    disabled={isActionLoading}
                  >
                    + Nộp minh chứng
                  </button>
                )}
              </div>
            </div>
          );
      }
    }

    if (activity.isMandatory) {
      return (
        <span className="pill pill-red">
          <span className="pill-dot" />
          Bắt buộc tham gia
        </span>
      );
    }

    return (
      <Button
        variant="primary"
        size="sm"
        onClick={handleRegister}
        isLoading={isActionLoading}
        leftIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
      >
        Đăng ký tham gia
      </Button>
    );
  };

  return (
    <>
      <div className="card group hover:border-[var(--rule-md)] hover:shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] duration-150">
        <div className="p-5 flex flex-col gap-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div
                className="w-10 h-10 rounded-[var(--r-lg)] bg-[var(--primary-fill)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <Award className="w-5 h-5 text-[var(--primary-text)]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif font-semibold text-base sm:text-lg text-[var(--ink-1)] leading-snug break-words">
                  {activity.name}
                </h3>
                {activity.description && (
                  <p className="text-sm text-[var(--ink-2)] mt-1 line-clamp-2 leading-relaxed">
                    {activity.description}
                  </p>
                )}
              </div>
            </div>

            {isAdminOrOwner && (
              <div className="flex gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onEdit(activity)}
                  aria-label={`Chỉnh sửa ${activity.name}`}
                  className="p-2 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] transition-colors"
                  title="Chỉnh sửa"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(activity.id as number)}
                  aria-label={`Xóa ${activity.name}`}
                  className="p-2 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
                  title="Xóa hoạt động"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Meta info */}
          <div className="flex flex-wrap gap-2 text-xs text-[var(--ink-2)]">
            <div className="inline-flex items-center gap-1.5 bg-[var(--bg-surface-2)] px-2.5 py-1 rounded-[var(--r-md)] border border-[var(--rule)] tabular-nums">
              <Calendar
                className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <span>
                {formatDate(activity.startAt)}
                {activity.endAt && (
                  <>
                    <span className="text-[var(--ink-4)] mx-1.5">→</span>
                    {formatDate(activity.endAt)}
                  </>
                )}
              </span>
            </div>
            {activity.location && (
              <div className="inline-flex items-center gap-1.5 bg-[var(--bg-surface-2)] px-2.5 py-1 rounded-[var(--r-md)] border border-[var(--rule)] min-w-0">
                <MapPin
                  className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate max-w-[200px]">
                  {activity.location}
                </span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--rule)]">
            <div className="flex items-center gap-2">
              {activity.point != null && (
                <span className="pill pill-amber font-mono tabular-nums">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  +{activity.point}đ
                </span>
              )}
              {activity.isMandatory ? (
                <span className="pill pill-red">
                  <span className="pill-dot" />
                  Bắt buộc
                </span>
              ) : (
                <span className="pill pill-blue">
                  <span className="pill-dot" />
                  Tự nguyện
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isAdminOrOwner ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewRegistrations(activity)}
                >
                  Xem đăng ký →
                </Button>
              ) : (
                renderRegistrationStatus()
              )}
            </div>
          </div>

          {/* Inline Proof Input */}
          {showProofInput && (
            <div className="pt-3 border-t border-dashed border-[var(--rule)] animate-fade-in flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`proof-url-${activity.id}`}
                  className="input-label"
                >
                  Link minh chứng tham gia
                </label>
                <span className="text-xs text-[var(--ink-3)]">
                  Drive, ảnh upload…
                </span>
              </div>
              <div className="flex gap-2">
                <div className="input-field flex-1">
                  <input
                    id={`proof-url-${activity.id}`}
                    type="url"
                    placeholder="https://…"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    disabled={isActionLoading}
                  />
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveProof}
                  disabled={isActionLoading || !proofUrl.trim()}
                >
                  Nộp
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowProofInput(false);
                    setProofUrl("");
                  }}
                  disabled={isActionLoading}
                >
                  Hủy
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        onConfirm={
          confirmAction === "cancel-reg" ? executeCancel : executeRemoveProof
        }
        isLoading={isActionLoading}
        title={
          confirmAction === "cancel-reg"
            ? "Hủy đăng ký hoạt động"
            : "Xóa minh chứng"
        }
        description={
          confirmAction === "cancel-reg"
            ? "Bạn có chắc chắn muốn hủy đăng ký tham gia hoạt động này không?"
            : "Bạn có chắc chắn muốn xóa minh chứng đã nộp này không?"
        }
        confirmText="Xác nhận"
        variant="danger"
      />
    </>
  );
};
