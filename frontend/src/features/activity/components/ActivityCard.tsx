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
import { Badge, Button, ConfirmModal, FormField, Input } from "@shared/components/ui";

interface ActivityCardProps {
  activity: Activity;
  myRole: string;
  onEdit: (activity: Activity) => void;
  onDelete: (id: number) => void;
  onViewRegistrations: (activity: Activity) => void;
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const formatDate = (iso: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateFormatter.format(d);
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
  const [confirmKind, setConfirmKind] = useState<"cancel" | "removeProof" | null>(
    null,
  );

  useEffect(() => {
    if (activity.id != null && !isAdminOrOwner) {
      fetchRegistrations(activity.id);
    }
  }, [activity.id, fetchRegistrations, isAdminOrOwner]);

  const myReg = (() => {
    const userRegs = registrations.filter(
      (r) => String(r.creatorUserId) === String(user?.id),
    );
    if (userRegs.length === 0) return undefined;
    const latest = userRegs.reduce(
      (acc, cur) => (Number(cur.id) > Number(acc.id) ? cur : acc),
      userRegs[0],
    );
    if (latest.status === ActivityRegistrationStatus.CANCELLED) return undefined;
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

  const handleSaveProof = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleConfirmDialog = async () => {
    if (!myReg || !confirmKind) return;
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

  const renderMemberActions = () => {
    if (isAdminOrOwner) return null;

    if (myReg) {
      switch (myReg.status) {
        case ActivityRegistrationStatus.APPROVED:
          return (
            <div className="flex flex-wrap items-center gap-2 justify-end">
              <Badge variant="success" dot>
                Đã duyệt
              </Badge>
              {myReg.proofUrl && (
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  <span>Minh chứng</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          );
        case ActivityRegistrationStatus.REJECTED:
          return (
            <div className="flex flex-wrap items-center gap-2 justify-end">
              <Badge variant="danger" dot>
                Từ chối
              </Badge>
              <Button
                variant="primary"
                size="xs"
                isLoading={isActionLoading}
                onClick={handleRegister}
                rightIcon={<ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
              >
                Đăng ký lại
              </Button>
            </div>
          );
        case ActivityRegistrationStatus.PENDING:
        default:
          return (
            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warning" dot>
                  Chờ phê duyệt
                </Badge>
                <button
                  type="button"
                  onClick={() => setConfirmKind("cancel")}
                  disabled={isActionLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--red-text)] hover:underline disabled:opacity-50"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span>Hủy đăng ký</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {myReg.proofUrl ? (
                  <>
                    <a
                      href={myReg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-[var(--primary)] hover:underline"
                    >
                      <span>Xem minh chứng</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <span className="text-[var(--ink-3)]" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setConfirmKind("removeProof")}
                      disabled={isActionLoading}
                      className="font-semibold text-[var(--red-text)] hover:underline"
                    >
                      Xóa minh chứng
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput((prev) => !prev)}
                    disabled={isActionLoading}
                    className="font-semibold text-[var(--primary)] hover:underline"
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
      return null; // Already labeled "Bắt buộc" on the left
    }

    return (
      <Button
        variant="primary"
        size="sm"
        isLoading={isActionLoading}
        onClick={handleRegister}
        rightIcon={<ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
      >
        Đăng ký tham gia
      </Button>
    );
  };

  return (
    <>
      <article className="group rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] hover:border-[var(--rule-md)] transition-[border-color,box-shadow] duration-150 p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-[var(--r-md)] bg-[var(--primary-fill)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 mt-0.5"
            >
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                title={activity.name}
                className="font-semibold text-base text-[var(--ink-1)] leading-snug line-clamp-1"
              >
                {activity.name}
              </h2>
              {activity.description && (
                <p className="text-sm text-[var(--ink-2)] mt-1 line-clamp-2 leading-relaxed">
                  {activity.description}
                </p>
              )}
            </div>
          </div>

          {isAdminOrOwner && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(activity)}
                aria-label={`Chỉnh sửa ${activity.name}`}
                title="Chỉnh sửa"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(activity.id as number)}
                aria-label={`Xóa ${activity.name}`}
                title="Xóa hoạt động"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-[var(--ink-2)]">
          <div className="inline-flex items-center gap-1.5 bg-[var(--bg-surface-2)] px-2.5 py-1 rounded-[var(--r-sm)] border border-[var(--rule)] tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" aria-hidden="true" />
            <span>
              {formatDate(activity.startAt)}
              {activity.endAt && (
                <>
                  <span className="text-[var(--ink-3)] mx-1.5">→</span>
                  {formatDate(activity.endAt)}
                </>
              )}
            </span>
          </div>
          {activity.location && (
            <div className="inline-flex items-center gap-1.5 bg-[var(--bg-surface-2)] px-2.5 py-1 rounded-[var(--r-sm)] border border-[var(--rule)] min-w-0 max-w-full">
              <MapPin className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" aria-hidden="true" />
              <span className="truncate">{activity.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--rule)]">
          <div className="flex items-center gap-2 flex-wrap">
            {activity.point != null && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--amber-fill)] text-[var(--amber-text)] border border-[var(--amber-border)] text-xs font-semibold tabular-nums">
                <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                +{activity.point}đ
              </span>
            )}
            <Badge variant={activity.isMandatory ? "danger" : "primary"} dot>
              {activity.isMandatory ? "Bắt buộc" : "Tự nguyện"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {isAdminOrOwner ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewRegistrations(activity)}
                rightIcon={<ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
              >
                Xem đăng ký
              </Button>
            ) : (
              renderMemberActions()
            )}
          </div>
        </div>

        {showProofInput && (
          <form
            onSubmit={handleSaveProof}
            className="pt-3 border-t border-dashed border-[var(--rule-md)] space-y-2"
          >
            <FormField
              label="Liên kết minh chứng tham gia"
              helper="Ví dụ: Google Drive, ảnh đã tải lên…"
            >
              {(fieldProps) => (
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    {...fieldProps}
                    type="url"
                    inputMode="url"
                    spellCheck={false}
                    required
                    placeholder="https://example.com/minh-chung"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    disabled={isActionLoading}
                    wrapperClassName="flex-1"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={isActionLoading}
                      disabled={!proofUrl.trim()}
                    >
                      Nộp
                    </Button>
                    <Button
                      variant="ghost"
                      size="md"
                      disabled={isActionLoading}
                      onClick={() => {
                        setShowProofInput(false);
                        setProofUrl("");
                      }}
                    >
                      Hủy
                    </Button>
                  </div>
                </div>
              )}
            </FormField>
          </form>
        )}
      </article>

      <ConfirmModal
        isOpen={confirmKind !== null}
        onClose={() => !isActionLoading && setConfirmKind(null)}
        onConfirm={handleConfirmDialog}
        isLoading={isActionLoading}
        variant="danger"
        title={
          confirmKind === "cancel" ? "Hủy đăng ký hoạt động?" : "Xóa minh chứng?"
        }
        description={
          confirmKind === "cancel"
            ? "Bạn có chắc chắn muốn hủy đăng ký tham gia hoạt động này không?"
            : "Bạn có chắc chắn muốn xóa liên kết minh chứng đã nộp không?"
        }
        confirmText={confirmKind === "cancel" ? "Hủy đăng ký" : "Xóa minh chứng"}
      />
    </>
  );
};
