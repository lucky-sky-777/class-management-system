import React, { useEffect, useState } from "react";
import { Icons } from "@shared/components/icons";
import type { Activity } from "@features/activity/types";
import { useAuth } from "@features/auth";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@shared/domain/enums";
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  FormField,
  Input,
} from "@shared/components/ui";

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
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-accent-strong hover:underline"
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
                  className="cursor-pointer text-xs font-medium text-danger-text hover:underline disabled:opacity-40"
                >
                  Hủy đăng ký
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {myReg.proofUrl ? (
                  <>
                    <a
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
                      className="cursor-pointer font-medium text-danger-text hover:underline"
                    >
                      Xóa minh chứng
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput((prev) => !prev)}
                    disabled={isActionLoading}
                    className="cursor-pointer font-medium text-accent-strong hover:underline"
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
        Đăng ký
      </Button>
    );
  };

  return (
    <>
      <Card as="article" padded className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3
                title={activity.name}
                className="line-clamp-1 text-[15px] font-semibold text-ink"
              >
                {activity.name}
              </h3>
              {activity.description && (
                <p className="mt-1 line-clamp-2 text-sm text-ink-2">
                  {activity.description}
                </p>
              )}
            </div>

            {isAdminOrOwner && (
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onEdit(activity)}
                  aria-label={`Chỉnh sửa ${activity.name}`}
                  title="Chỉnh sửa"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 transition-colors hover:bg-canvas-subtle hover:text-ink"
                >
                  <Icons.Edit size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(activity.id as number)}
                  aria-label={`Xóa ${activity.name}`}
                  title="Xóa hoạt động"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 transition-colors hover:bg-danger/[0.12] hover:text-danger-text"
                >
                  <Icons.Trash size={15} />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-2">
            <div className="inline-flex items-center gap-1.5 tabular-nums">
              <Icons.Calendar size={14} className="shrink-0 text-ink-3" />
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
                <Icons.Map size={14} className="shrink-0 text-ink-3" />
                <span className="truncate">{activity.location}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {activity.point != null && (
                <Badge variant="neutral" className="tabular-nums">
                  +{activity.point}đ rèn luyện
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
                  rightIcon={<Icons.ArrowRight size={14} />}
                >
                  Danh sách đăng ký
                </Button>
              ) : (
                renderMemberActions()
              )}
            </div>
          </div>

          {showProofInput && (
            <form
              onSubmit={handleSaveProof}
              className="border-t border-hairline pt-3"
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
                        size="sm"
                        isLoading={isActionLoading}
                        disabled={!proofUrl.trim()}
                      >
                        Nộp
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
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
        </div>
      </Card>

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
