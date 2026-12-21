import React, { useEffect, useMemo, useState } from "react";
import { Icons } from "@/components/lg";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  EmptyState,
  ErrorState,
  LoadingState,
  MetricStrip,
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
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="md"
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
    >
      <div className="space-y-4">
        {!isLoading && registrations.length > 0 && (
          <MetricStrip
            items={[
              { id: "approved", label: "Đã duyệt", value: counts.approved, tone: "success" },
              { id: "pending", label: "Chờ duyệt", value: counts.pending, tone: "warning" },
              { id: "rejected", label: "Từ chối", value: counts.rejected, tone: "danger" },
            ]}
          />
        )}

        {isLoading ? (
          <LoadingState size="sm" label="Đang tải danh sách đăng ký…" />
        ) : error ? (
          <ErrorState message={error} />
        ) : registrations.length === 0 ? (
          <EmptyState
            icon={<Icons.Users size={20} />}
            title="Chưa có ai đăng ký"
            description="Danh sách đăng ký hiện đang trống."
            className="py-12"
          />
        ) : (
          <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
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
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap"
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

                  <div className="flex shrink-0 items-center gap-1.5">
                    {reg.proofUrl && (
                      <a // lg-audit-ignore: external proof URL
                        href={reg.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Xem minh chứng của ${reg.creatorDisplayName}`}
                        title="Xem minh chứng"
                        className="ws-icon-btn lg-hit"
                      >
                        <Icons.ArrowUpRight size={16} />
                      </a>
                    )}

                    {reg.status === ActivityRegistrationStatus.PENDING ? (
                      <>
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleAction(reg.id as ID, "reject")}
                          disabled={processingId !== null}
                          isLoading={
                            processingId === reg.id &&
                            processingAction === "reject"
                          }
                        >
                          Từ chối
                        </Button>
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() => handleAction(reg.id as ID, "approve")}
                          disabled={processingId !== null}
                          isLoading={
                            processingId === reg.id &&
                            processingAction === "approve"
                          }
                        >
                          Duyệt
                        </Button>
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
      </div>
    </Drawer>
  );
};
