import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle, XCircle, ExternalLink, Users } from "lucide-react";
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
        <span className="inline-flex items-center gap-2 flex-wrap">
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
              { label: "Đã duyệt", count: counts.approved, cls: "text-[var(--green-text)]" },
              { label: "Chờ duyệt", count: counts.pending, cls: "text-[var(--amber-text)]" },
              { label: "Từ chối", count: counts.rejected, cls: "text-[var(--red-text)]" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-md)] py-2"
              >
                <p className={`font-bold text-lg tabular-nums leading-tight ${s.cls}`}>
                  {s.count}
                </p>
                <p className="text-[11px] text-[var(--ink-3)]">{s.label}</p>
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
          icon={<Users size={20} />}
          title="Chưa có ai đăng ký"
          description="Danh sách đăng ký hiện đang trống."
          className="border-0 py-10"
        />
      ) : (
        <div className="divide-y divide-[var(--rule)]">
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
                className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Avatar
                    src={reg.creatorAvatarUrl ?? undefined}
                    name={reg.creatorDisplayName || "Thành viên"}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[var(--ink-1)] truncate">
                      {reg.creatorDisplayName}
                    </p>
                    <p className="text-xs text-[var(--ink-3)] tabular-nums">
                      {formattedDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {reg.proofUrl && (
                    <a
                      href={reg.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Xem minh chứng của ${reg.creatorDisplayName}`}
                      title="Xem minh chứng"
                      className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] transition-[background-color,color] duration-140"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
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
                        className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--green-fill)] border border-[var(--green-border)] text-[var(--green-text)] hover:brightness-95 transition-[filter] duration-140 disabled:opacity-50"
                      >
                        {processingId === reg.id && processingAction === "approve" ? (
                          <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(reg.id as ID, "reject")}
                        aria-label={`Từ chối ${reg.creatorDisplayName}`}
                        title="Từ chối"
                        disabled={processingId !== null}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] hover:brightness-95 transition-[filter] duration-140 disabled:opacity-50"
                      >
                        {processingId === reg.id && processingAction === "reject" ? (
                          <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" aria-hidden="true" />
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
