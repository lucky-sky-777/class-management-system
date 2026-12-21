import React, { useEffect, useMemo, useState } from "react";
import * as Icons from "@/components/lg/icons";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  EmptyState,
  ErrorState,
  LoadingState,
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
      width="md"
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
          <div className="grid grid-cols-3 divide-x divide-hairline rounded-lg border border-hairline bg-surface text-center">
            {[
              { label: "Đã duyệt", count: counts.approved, cls: "text-success-text" },
              { label: "Chờ duyệt", count: counts.pending, cls: "text-warning-text" },
              { label: "Từ chối", count: counts.rejected, cls: "text-danger-text" },
            ].map((s) => (
              <div key={s.label} className="py-2">
                <p className={`text-base font-semibold tabular-nums ${s.cls}`}>
                  {s.count}
                </p>
                <p className="text-[11px] text-ink-3">{s.label}</p>
              </div>
            ))}
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <LoadingState size="sm" label="Đang tải danh sách đăng ký…" />
      ) : error ? (
        <div className="p-5">
          <ErrorState message={error} />
        </div>
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={<Icons.Users size={20} />}
          title="Chưa có ai đăng ký"
          description="Danh sách đăng ký hiện đang trống."
          className="py-12"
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
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar
                    src={reg.creatorAvatarUrl ?? undefined}
                    name={reg.creatorDisplayName || "Thành viên"}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {reg.creatorDisplayName}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
                      <span className="tabular-nums">{formattedDate}</span>
                      {reg.proofUrl && (
                        <a
                          href={reg.proofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-medium text-accent-strong hover:underline"
                        >
                          <span>Minh chứng</span>
                          <Icons.ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1.5">
                  {reg.status === ActivityRegistrationStatus.PENDING ? (
                    <>
                      <Button
                        variant="outline"
                        size="xs"
                        disabled={processingId !== null}
                        isLoading={
                          processingId === reg.id && processingAction === "reject"
                        }
                        onClick={() => handleAction(reg.id as ID, "reject")}
                      >
                        Từ chối
                      </Button>
                      <Button
                        variant="primary"
                        size="xs"
                        disabled={processingId !== null}
                        isLoading={
                          processingId === reg.id && processingAction === "approve"
                        }
                        onClick={() => handleAction(reg.id as ID, "approve")}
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
    </Drawer>
  );
};
