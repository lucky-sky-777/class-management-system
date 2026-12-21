import React, { useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  Star,
  Pencil,
  Trash2,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import type { Activity } from "@features/activity/types";
import { useAuth } from "@features/auth";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@shared/domain/enums";
import { Badge } from "@shared/components/ui/Badge";
import { Button } from "@shared/components/ui/Button";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";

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
  const [confirmKind, setConfirmKind] = useState<"cancel" | "proof" | null>(
    null,
  );

  useEffect(() => {
    if (activity.id != null && !isAdminOrOwner) {
      fetchRegistrations(activity.id);
    }
  }, [activity.id, fetchRegistrations, isAdminOrOwner]);

  const myReg = (() => {
    const userRegs = registrations.filter((r) => r.creatorUserId === user?.id);
    if (userRegs.length === 0) return undefined;
    const latest = userRegs.reduce(
      (acc, current) =>
        Number(current.id) > Number(acc.id) ? current : acc,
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

  const handleConfirmAction = async () => {
    if (!myReg || isActionLoading || !confirmKind) return;
    setIsActionLoading(true);
    try {
      if (confirmKind === "cancel") {
        await cancel(myReg.id);
      } else {
        await cancelProof(myReg.id, activity.id);
      }
      setConfirmKind(null);
    } finally {
      setIsActionLoading(false);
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

  const renderRegistrationStatus = () => {
    if (isAdminOrOwner) return null;

    if (myReg) {
      switch (myReg.status) {
        case ActivityRegistrationStatus.APPROVED:
          return (
            <div className="flex flex-col items-end gap-1">
              <Badge tone="success">Đã duyệt tham gia</Badge>
              {myReg.proofUrl ? (
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[var(--primary-text)] hover:underline inline-flex items-center gap-0.5"
                >
                  Xem minh chứng
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          );
        case ActivityRegistrationStatus.REJECTED:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <Badge tone="danger">Từ chối tham gia</Badge>
              <Button
                variant="secondary"
                size="xs"
                onClick={() => void handleRegister()}
                disabled={isActionLoading}
              >
                Đăng ký lại
              </Button>
            </div>
          );
        case ActivityRegistrationStatus.PENDING:
        default:
          return (
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <Badge tone="warning">Chờ phê duyệt</Badge>
                <button
                  type="button"
                  onClick={() => setConfirmKind("cancel")}
                  disabled={isActionLoading}
                  className="text-xs text-[var(--red-text)] hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                >
                  <LogOut size={12} aria-hidden="true" />
                  Hủy
                </button>
              </div>
              <div className="text-xs flex items-center gap-2">
                {myReg.proofUrl ? (
                  <>
                    <a
                      href={myReg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary-text)] hover:underline inline-flex items-center gap-0.5"
                    >
                      Xem minh chứng
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                    <span className="text-[var(--ink-4)]" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmKind("proof")}
                      className="text-[var(--red-text)] hover:underline"
                      disabled={isActionLoading}
                    >
                      Xóa
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput(true)}
                    className="text-[var(--primary-text)] hover:underline font-medium"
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
      return <Badge tone="danger">Bắt buộc tham gia</Badge>;
    }

    return (
      <Button
        variant="primary"
        size="xs"
        onClick={() => void handleRegister()}
        disabled={isActionLoading}
        isLoading={isActionLoading}
      >
        <span>Đăng ký tham gia</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </Button>
    );
  };

  return (
    <>
      <article className="group rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] hover:border-[var(--rule-md)] p-5 flex flex-col gap-4 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink-1)] leading-snug break-words">
              {activity.name}
            </h3>
            {activity.description ? (
              <p className="text-[13px] text-[var(--ink-2)] mt-1 line-clamp-2 leading-5">
                {activity.description}
              </p>
            ) : null}
          </div>
          {isAdminOrOwner ? (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(activity)}
                aria-label={`Chỉnh sửa ${activity.name}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Pencil size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(activity.id as number)}
                aria-label={`Xóa ${activity.name}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--ink-3)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} aria-hidden="true" />
            {formatDate(activity.startAt)}
            {activity.endAt ? ` → ${formatDate(activity.endAt)}` : ""}
          </span>
          {activity.location ? (
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[240px]">{activity.location}</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--rule)]">
          <div className="flex items-center gap-2">
            {activity.point != null ? (
              <Badge tone="warning" className="font-mono tabular-nums">
                <Star size={11} className="fill-current mr-1" aria-hidden="true" />
                +{activity.point}đ
              </Badge>
            ) : null}
            <Badge tone={activity.isMandatory ? "danger" : "neutral"}>
              {activity.isMandatory ? "Bắt buộc" : "Tự nguyện"}
            </Badge>
          </div>

          {isAdminOrOwner ? (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => onViewRegistrations(activity)}
            >
              Xem đăng ký →
            </Button>
          ) : (
            renderRegistrationStatus()
          )}
        </div>

        {showProofInput ? (
          <div className="pt-3 border-t border-dashed border-[var(--rule)] flex flex-col gap-2">
            <label
              htmlFor={`proof-url-${activity.id}`}
              className="text-xs font-medium text-[var(--ink-2)]"
            >
              Link minh chứng (Drive, ảnh tải lên…)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id={`proof-url-${activity.id}`}
                type="url"
                placeholder="https://…"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                className="flex-1 min-w-0 h-9 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[10px] px-3 text-base sm:text-sm text-[var(--ink-1)] focus:border-[var(--primary-text)] outline-none placeholder:text-[var(--ink-4)]"
                disabled={isActionLoading}
              />
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => void handleSaveProof()}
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
          </div>
        ) : null}
      </article>

      <ConfirmDialog
        isOpen={confirmKind != null}
        onClose={() => setConfirmKind(null)}
        onConfirm={() => void handleConfirmAction()}
        isLoading={isActionLoading}
        title={confirmKind === "cancel" ? "Hủy đăng ký" : "Xóa minh chứng"}
        description={
          confirmKind === "cancel"
            ? "Bạn có chắc chắn muốn hủy đăng ký tham gia hoạt động này?"
            : "Bạn có chắc chắn muốn xóa minh chứng này?"
        }
        confirmLabel={confirmKind === "cancel" ? "Hủy đăng ký" : "Xóa minh chứng"}
      />
    </>
  );
};
