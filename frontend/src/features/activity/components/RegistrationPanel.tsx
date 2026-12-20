import React, { useEffect, useMemo, useState } from "react";
import { Icons } from "@/components/lg";
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
} from "@shared/components/ui";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@features/activity/types";
import type { Activity } from "@features/activity/types";
import type { ID } from "@shared/utils/common";

interface RegistrationPanelProps {
  activity: Activity | null;
  isOpen: boolean;
  onClose: () => void;
  onChanged?: () => void;
}

const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case ActivityRegistrationStatus.APPROVED:
      return <Badge variant="success" dot>Đã duyệt</Badge>;
    case ActivityRegistrationStatus.REJECTED:
      return <Badge variant="danger" dot>Đã từ chối</Badge>;
    case ActivityRegistrationStatus.CANCELLED:
      return <Badge variant="neutral" dot>Đã hủy</Badge>;
    default:
      return <Badge variant="warning" dot>Chờ duyệt</Badge>;
  }
};

export const RegistrationPanel: React.FC<RegistrationPanelProps> = ({
  activity,
  isOpen,
  onClose,
  onChanged,
}) => {
  const {
    registrations,
    isLoading,
    error,
    fetchRegistrations,
    approve,
    reject,
  } = useRegistrations(activity?.classId);

  const [processingId, setProcessingId] = useState<ID | null>(null);
  const [processingAction, setProcessingAction] = useState<
    "approve" | "reject" | null
  >(null);

  const handleAction = async (regId: ID, action: "approve" | "reject") => {
    setProcessingId(regId);
    setProcessingAction(action);
    try {
      if (action === "approve") await approve(regId);
      else await reject(regId);
      onChanged?.();
    } finally {
      setProcessingId(null);
      setProcessingAction(null);
    }
  };

  useEffect(() => {
    if (isOpen && activity?.id != null) {
      fetchRegistrations(activity.id as ID);
    }
  }, [isOpen, activity?.id, fetchRegistrations]);

  const counts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    for (const r of registrations) {
      if (r.status === ActivityRegistrationStatus.APPROVED) approved += 1;
      else if (r.status === ActivityRegistrationStatus.PENDING) pending += 1;
      else if (r.status === ActivityRegistrationStatus.REJECTED) rejected += 1;
    }
    return { approved, pending, rejected };
  }, [registrations]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      mobileSheet
      title={
        <span className="inline-flex flex-wrap items-center gap-2">
          <span>Danh sách đăng ký</span>
          {counts.pending > 0 && (
            <Badge variant="warning" className="tabular-nums">
              {counts.pending} chờ duyệt
            </Badge>
          )}
        </span>
      }
      subtitle={activity?.name}
      footer={
        !isLoading && registrations.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Đã duyệt", count: counts.approved, cls: "text-success-text" },
              { label: "Chờ duyệt", count: counts.pending, cls: "text-warning-text" },
              { label: "Từ chối", count: counts.rejected, cls: "text-danger-text" },
            ].map((s) => (
              <div key={s.label} className="rounded-ui-control bg-surface-2 py-2">
                <p className={`text-ui-title-2 tabular-nums ${s.cls}`}>
                  {s.count}
                </p>
                <p className="text-ui-caption text-ink-2">{s.label}</p>
              </div>
            ))}
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <LoadingState size="sm" label="Đang tải danh sách đăng ký…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={<Icons.Users size={20} />}
          title="Chưa có ai đăng ký"
          description="Danh sách đăng ký hiện đang trống."
          className="py-10"
        />
      ) : (
        <div className="divide-y divide-hairline">
          {registrations.map((reg) => {
            const formattedDate = (() => {
              const d = new Date(reg.createdAt);
              return Number.isNaN(d.getTime())
                ? reg.createdAt
                : dateTimeFmt.format(d);
            })();

            return (
              <div
                key={reg.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 sm:flex-nowrap"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar
                    src={reg.creatorAvatarUrl ?? undefined}
                    name={reg.creatorDisplayName || "Thành viên"}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-ui-headline text-ink">
                      {reg.creatorDisplayName}
                    </p>
                    <p className="text-ui-caption tabular-nums text-ink-2">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {reg.proofUrl && (
                    <a // lg-audit-ignore: external proof URL
                      href={reg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Xem minh chứng của ${reg.creatorDisplayName}`}
                      title="Xem minh chứng"
                      className="lg-toolbar__btn lg-hit text-ink-2 hover:text-ink"
                    >
                      <Icons.ArrowUpRight size={16} />
                    </a>
                  )}

                  {reg.status === ActivityRegistrationStatus.PENDING ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(reg.id as ID, "approve")}
                        aria-label={`Duyệt ${reg.creatorDisplayName}`}
                        title="Duyệt"
                        disabled={processingId !== null}
                        className="lg-toolbar__btn lg-hit text-success-text disabled:opacity-40"
                      >
                        {processingId === reg.id && processingAction === "approve" ? (
                          <Icons.Refresh size={16} className="animate-spin" />
                        ) : (
                          <Icons.Success size={18} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(reg.id as ID, "reject")}
                        aria-label={`Từ chối ${reg.creatorDisplayName}`}
                        title="Từ chối"
                        disabled={processingId !== null}
                        className="lg-toolbar__btn lg-hit text-danger-text disabled:opacity-40"
                      >
                        {processingId === reg.id && processingAction === "reject" ? (
                          <Icons.Refresh size={16} className="animate-spin" />
                        ) : (
                          <Icons.Error size={18} />
                        )}
                      </button>
                    </>
                  ) : (
                    <StatusPill status={reg.status} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
};
