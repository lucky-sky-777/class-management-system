import React, { useEffect, useState } from "react";
import { Icons, UICard } from "@/components/lg";
import type { Activity } from "@features/activity/types";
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
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Badge variant="success" dot>
                Đã duyệt
              </Badge>
              {myReg.proofUrl && (
                <a // lg-audit-ignore: external proof URL
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-ui-caption font-medium text-accent-strong hover:underline"
                >
                  <span>Minh chứng</span>
                  <Icons.ArrowUpRight size={12} />
                </a>
              )}
            </div>
          );
        case ActivityRegistrationStatus.REJECTED:
          return (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Badge variant="danger" dot>
                Từ chối
              </Badge>
              <Button
                variant="primary"
                size="xs"
                isLoading={isActionLoading}
                onClick={handleRegister}
                rightIcon={<Icons.ArrowUpRight size={13} />}
              >
                Đăng ký lại
              </Button>
            </div>
          );
        case ActivityRegistrationStatus.PENDING:
        default:
          return (
            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warning" dot>
                  Chờ phê duyệt
                </Badge>
                <button
                  type="button"
                  onClick={() => setConfirmKind("cancel")}
                  disabled={isActionLoading}
                  className="inline-flex items-center gap-1 text-ui-caption font-medium text-danger-text hover:underline disabled:opacity-40"
                >
                  <span>Hủy đăng ký</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-ui-caption">
                {myReg.proofUrl ? (
                  <>
                    <a // lg-audit-ignore: external proof URL
                      href={myReg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-accent-strong hover:underline"
                    >
                      <span>Xem minh chứng</span>
                      <Icons.ArrowUpRight size={12} />
                    </a>
                    <span className="text-ink-3" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setConfirmKind("removeProof")}
                      disabled={isActionLoading}
                      className="font-medium text-danger-text hover:underline"
                    >
                      Xóa minh chứng
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput((prev) => !prev)}
                    disabled={isActionLoading}
                    className="font-medium text-accent-strong hover:underline"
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
      return null;
    }

    return (
      <Button
        variant="primary"
        size="sm"
        isLoading={isActionLoading}
        onClick={handleRegister}
        rightIcon={<Icons.ArrowUpRight size={14} />}
      >
        Đăng ký tham gia
      </Button>
    );
  };

  return (
    <>
      <UICard as="article" className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 title={activity.name} className="line-clamp-1 text-ui-title-3 text-ink">
              {activity.name}
            </h3>
            {activity.description && (
              <p className="mt-1 line-clamp-2 text-ui-callout text-ink-2">
                {activity.description}
              </p>
            )}
          </div>

          {isAdminOrOwner && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(activity)}
                aria-label={`Chỉnh sửa ${activity.name}`}
                title="Chỉnh sửa"
                className="lg-toolbar__btn lg-hit text-ink-2 hover:text-ink"
              >
                <Icons.Edit size={16} />
              </button>
              <button
                type="button"
                onClick={() => onDelete(activity.id as number)}
                aria-label={`Xóa ${activity.name}`}
                title="Xóa hoạt động"
                className="lg-toolbar__btn lg-hit text-ink-2 hover:text-danger-text"
              >
                <Icons.Trash size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-ui-caption text-ink-2">
          <div className="inline-flex items-center gap-1.5 tabular-nums">
            <Icons.Calendar size={14} className="shrink-0 text-ink-2" />
            <span>
              {formatDate(activity.startAt)}
              {activity.endAt && (
                <>
                  <span className="mx-1.5 text-ink-3">→</span>
                  {formatDate(activity.endAt)}
                </>
              )}
            </span>
          </div>
          {activity.location && (
            <div className="inline-flex min-w-0 max-w-full items-center gap-1.5">
              <Icons.Map size={14} className="shrink-0 text-ink-2" />
              <span className="truncate">{activity.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {activity.point != null && (
              <Badge variant="neutral" className="tabular-nums">
                +{activity.point}đ
              </Badge>
            )}
            <Badge variant={activity.isMandatory ? "danger" : "info"} dot>
              {activity.isMandatory ? "Bắt buộc" : "Tự nguyện"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {isAdminOrOwner ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewRegistrations(activity)}
                rightIcon={<Icons.ArrowUpRight size={14} />}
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
            className="space-y-2 border-t border-hairline pt-3"
          >
            <FormField
              label="Liên kết minh chứng tham gia"
              helper="Ví dụ: Google Drive, ảnh đã tải lên…"
            >
              {(fieldProps) => (
                <div className="flex flex-col gap-2 sm:flex-row">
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
                  <div className="flex shrink-0 items-center gap-2">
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
      </UICard>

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
