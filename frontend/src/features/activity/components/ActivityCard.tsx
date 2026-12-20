import React, { useEffect, useState } from "react";
import { Badge, Button, Icons, UICard, UIInput } from "@/components/lg";
import type { Activity } from "@features/activity/types";
import { useAuth } from "@features/auth";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@shared/domain/enums";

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

  useEffect(() => {
    if (activity.id != null && !isAdminOrOwner) {
      fetchRegistrations(activity.id);
    }
  }, [activity.id, fetchRegistrations, isAdminOrOwner]);

  const myReg = (() => {
    const userRegs = registrations.filter((r) => r.creatorUserId === user?.id);
    if (userRegs.length === 0) return undefined;
    const latest = userRegs.reduce(
      (acc, current) => (Number(current.id) > Number(acc.id) ? current : acc),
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

  const handleCancel = async () => {
    if (!myReg || isActionLoading) return;
    if (window.confirm("Bạn có chắc chắn muốn hủy đăng ký tham gia hoạt động này?")) {
      setIsActionLoading(true);
      try {
        await cancel(myReg.id);
      } finally {
        setIsActionLoading(false);
      }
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

  const handleRemoveProof = async () => {
    if (!myReg || isActionLoading) return;
    if (window.confirm("Bạn có chắc muốn xóa minh chứng này?")) {
      setIsActionLoading(true);
      try {
        await cancelProof(myReg.id, activity.id);
      } finally {
        setIsActionLoading(false);
      }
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
              {myReg.proofUrl && (
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-ui-caption font-medium text-accent-strong hover:underline"
                >
                  Xem minh chứng
                  <Icons.ArrowUpRight size={12} />
                </a>
              )}
            </div>
          );
        case ActivityRegistrationStatus.REJECTED:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <Badge tone="danger">Từ chối tham gia</Badge>
              {myReg.proofUrl && (
                <a
                  href={myReg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-ui-caption font-medium text-accent-strong hover:underline"
                >
                  Xem minh chứng
                  <Icons.ArrowUpRight size={12} />
                </a>
              )}
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={handleRegister}
                disabled={isActionLoading}
              >
                {isActionLoading ? "..." : "Đăng ký lại"}
              </Button>
            </div>
          );
        case ActivityRegistrationStatus.PENDING:
        default:
          return (
            <div className="flex flex-col items-end gap-1.5">
              <div className="flex items-center gap-2">
                <Badge tone="warning">Chờ phê duyệt</Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleCancel}
                  disabled={isActionLoading}
                  className="text-danger-text"
                >
                  Hủy
                </Button>
              </div>
              <div className="flex items-center gap-2 text-ui-caption">
                {myReg.proofUrl ? (
                  <>
                    <a
                      href={myReg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-accent-strong hover:underline"
                    >
                      Xem minh chứng
                      <Icons.ArrowUpRight size={12} />
                    </a>
                    <span className="text-ink-3">·</span>
                    <button
                      type="button"
                      onClick={handleRemoveProof}
                      className="font-medium text-danger-text hover:underline"
                      disabled={isActionLoading}
                    >
                      Xóa minh chứng
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProofInput(true)}
                    className="font-medium text-accent-strong hover:underline"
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
        type="button"
        variant="accent"
        size="xs"
        onClick={handleRegister}
        disabled={isActionLoading}
      >
        {isActionLoading ? "..." : "Đăng ký tham gia"}
      </Button>
    );
  };

  return (
    <UICard as="article" className="group flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-ui-control bg-surface-2 text-ink-2">
            <Icons.Trophy size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-ui-title-3 text-ink">{activity.name}</h3>
            {activity.description && (
              <p className="mt-1 line-clamp-2 text-ui-callout text-ink-2">
                {activity.description}
              </p>
            )}
          </div>
        </div>

        {isAdminOrOwner && (
          <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100">
            <Button
              type="button"
              variant="ghost"
              size="icon-ui"
              onClick={() => onEdit(activity)}
              aria-label="Chỉnh sửa"
            >
              <Icons.Edit size={16} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-ui"
              onClick={() => onDelete(activity.id as number)}
              aria-label="Xóa hoạt động"
              className="text-ink-2 hover:text-danger-text"
            >
              <Icons.Trash size={16} />
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-ui-subhead text-ink-2">
        <span className="inline-flex items-center gap-1.5 rounded-ui-control bg-surface-2 px-2.5 py-1 tabular-nums">
          <Icons.Calendar size={14} className="shrink-0" />
          {formatDate(activity.startAt)}
          {activity.endAt && ` → ${formatDate(activity.endAt)}`}
        </span>
        {activity.location && (
          <span className="inline-flex items-center gap-1.5 rounded-ui-control bg-surface-2 px-2.5 py-1">
            <Icons.MapPin size={14} className="shrink-0" />
            <span className="max-w-[12rem] truncate">{activity.location}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {activity.point != null && (
            <Badge tone="warning" dot={false}>
              +{activity.point}đ
            </Badge>
          )}
          <Badge tone={activity.isMandatory ? "danger" : "info"}>
            {activity.isMandatory ? "Bắt buộc" : "Tự nguyện"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {isAdminOrOwner ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onViewRegistrations(activity)}
            >
              <span>Xem đăng ký</span>
              <Icons.ArrowRight size={14} />
            </Button>
          ) : (
            renderRegistrationStatus()
          )}
        </div>
      </div>

      {showProofInput && (
        <div className="flex flex-col gap-2 border-t border-dashed border-hairline pt-3">
          <label className="text-ui-subhead text-ink-2">
            Link minh chứng tham gia hoạt động
          </label>
          <div className="flex gap-2">
            <UIInput
              type="url"
              placeholder="Nhập đường dẫn URL minh chứng..."
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              disabled={isActionLoading}
            />
            <Button
              type="button"
              variant="accent"
              size="ui"
              onClick={handleSaveProof}
              disabled={isActionLoading || !proofUrl.trim()}
            >
              Nộp
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="ui"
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
    </UICard>
  );
};
