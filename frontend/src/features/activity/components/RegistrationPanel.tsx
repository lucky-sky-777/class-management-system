import React, { useEffect, useState } from "react";
import { Badge, Button, EmptyState, Icons, Skeleton } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import { Avatar } from "@shared/components/ui/Avatar";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@features/activity/types";
import type { Activity } from "@features/activity/types";
import type { ID } from "@shared/utils/common";

interface RegistrationPanelProps {
  activity: Activity | null;
  isOpen: boolean;
  onClose: () => void;
}

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case ActivityRegistrationStatus.APPROVED:
      return <Badge tone="success">Đã duyệt</Badge>;
    case ActivityRegistrationStatus.REJECTED:
      return <Badge tone="danger">Đã từ chối</Badge>;
    case ActivityRegistrationStatus.CANCELLED:
      return <Badge tone="neutral">Đã hủy</Badge>;
    default:
      return <Badge tone="warning">Chờ duyệt</Badge>;
  }
};

export const RegistrationPanel: React.FC<RegistrationPanelProps> = ({
  activity,
  isOpen,
  onClose,
}) => {
  const { registrations, isLoading, error, fetchRegistrations, approve, reject } =
    useRegistrations(activity?.classId);

  const [processingId, setProcessingId] = useState<ID | null>(null);

  const handleApprove = async (regId: ID) => {
    setProcessingId(regId);
    await approve(regId);
    setProcessingId(null);
  };

  const handleReject = async (regId: ID) => {
    setProcessingId(regId);
    await reject(regId);
    setProcessingId(null);
  };

  useEffect(() => {
    if (isOpen && activity?.id != null) {
      fetchRegistrations(activity.id as ID);
    }
  }, [isOpen, activity?.id, fetchRegistrations]);

  const pendingCount = registrations.filter(
    (r) => r.status === ActivityRegistrationStatus.PENDING,
  ).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate">Danh sách đăng ký</span>
          {pendingCount > 0 && <Badge tone="warning">{pendingCount} chờ duyệt</Badge>}
        </div>
      }
    >
      {activity && (
        <p className="mb-3 text-ui-subhead text-ink-2">{activity.name}</p>
      )}

      {isLoading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-ui-card" />
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text"
        >
          {error}
        </div>
      )}

      {!isLoading && !error && registrations.length === 0 && (
        <EmptyState
          icon={<Icons.Users size={20} />}
          title="Chưa có ai đăng ký"
          body="Danh sách đăng ký hiện đang trống."
        />
      )}

      {!isLoading && registrations.length > 0 && (
        <div className="divide-y divide-hairline">
          {registrations.map((reg) => (
            <div key={reg.id} className="flex items-center gap-3 py-3">
              <Avatar
                src={reg.creatorAvatarUrl ?? undefined}
                name={reg.creatorDisplayName ?? "?"}
                size="sm"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-ui-headline text-ink">
                  {reg.creatorDisplayName}
                </p>
                <p className="text-ui-caption tabular-nums text-ink-2">{reg.createdAt}</p>
              </div>

              {reg.proofUrl && (
                <a
                  href={reg.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-8 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink"
                  aria-label="Xem minh chứng"
                >
                  <Icons.ArrowUpRight size={16} />
                </a>
              )}

              {reg.status === ActivityRegistrationStatus.PENDING ? (
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-ui"
                    onClick={() => handleApprove(reg.id as ID)}
                    aria-label="Duyệt"
                    disabled={processingId !== null}
                    className="text-success-text"
                  >
                    <Icons.Check size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-ui"
                    onClick={() => handleReject(reg.id as ID)}
                    aria-label="Từ chối"
                    disabled={processingId !== null}
                    className="text-danger-text"
                  >
                    <Icons.X size={16} />
                  </Button>
                </div>
              ) : (
                <StatusBadge status={reg.status} />
              )}
            </div>
          ))}
        </div>
      )}

      {!isLoading && registrations.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-hairline pt-4 text-center">
          {[
            {
              label: "Đã duyệt",
              count: registrations.filter(
                (r) => r.status === ActivityRegistrationStatus.APPROVED,
              ).length,
              tone: "text-success-text",
            },
            {
              label: "Chờ duyệt",
              count: pendingCount,
              tone: "text-warning-text",
            },
            {
              label: "Từ chối",
              count: registrations.filter(
                (r) => r.status === ActivityRegistrationStatus.REJECTED,
              ).length,
              tone: "text-danger-text",
            },
          ].map((s) => (
            <div key={s.label} className="rounded-ui-control bg-surface-2 py-2">
              <p className={`text-ui-title-2 tabular-nums ${s.tone}`}>{s.count}</p>
              <p className="text-ui-caption text-ink-2">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
