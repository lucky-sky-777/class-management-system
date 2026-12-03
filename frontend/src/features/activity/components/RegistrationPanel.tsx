import React, { useEffect, useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { useRegistrations } from "@features/activity/hooks/useRegistrations";
import { ActivityRegistrationStatus } from "@features/activity/types";
import type { Activity } from "@features/activity/types";
import { CheckCircle, XCircle, ExternalLink, Users, Loader2 } from "lucide-react";
import type { ID } from "@shared/utils/common";
import { Avatar } from "@shared/components/ui/Avatar";

interface RegistrationPanelProps {
  activity: Activity | null;
  isOpen: boolean;
  onClose: () => void;
}

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case ActivityRegistrationStatus.APPROVED:
      return (
        <span className="pill pill-green">
          <span className="pill-dot" />
          Đã duyệt
        </span>
      );
    case ActivityRegistrationStatus.REJECTED:
      return (
        <span className="pill pill-red">
          <span className="pill-dot" />
          Đã từ chối
        </span>
      );
    case ActivityRegistrationStatus.CANCELLED:
      return (
        <span className="pill bg-[var(--bg-surface-2)] text-[var(--ink-3)] border-[var(--rule)]">
          <span className="pill-dot" />
          Đã hủy
        </span>
      );
    default:
      return (
        <span className="pill pill-amber">
          <span className="pill-dot" />
          Chờ duyệt
        </span>
      );
  }
};

export const RegistrationPanel: React.FC<RegistrationPanelProps> = ({
  activity,
  isOpen,
  onClose,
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

  const handleApprove = async (regId: ID) => {
    setProcessingId(regId);
    setProcessingAction("approve");
    await approve(regId);
    setProcessingId(null);
    setProcessingAction(null);
  };

  const handleReject = async (regId: ID) => {
    setProcessingId(regId);
    setProcessingAction("reject");
    await reject(regId);
    setProcessingId(null);
    setProcessingAction(null);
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
      size="lg"
      title={
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate">Danh sách đăng ký</span>
          {pendingCount > 0 && (
            <span className="pill pill-amber text-xs tabular-nums">
              {pendingCount} chờ duyệt
            </span>
          )}
        </div>
      }
    >
      {activity && (
        <p className="text-xs text-[var(--ink-3)] font-semibold uppercase tracking-wider mb-4">
          {activity.name}
        </p>
      )}

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 skeleton rounded-[var(--r-lg)]" />
          ))}
        </div>
      )}

      {error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}

      {!isLoading && !error && registrations.length === 0 && (
        <div className="py-12 text-center space-y-2">
          <Users className="w-8 h-8 text-[var(--ink-4)] mx-auto" aria-hidden="true" />
          <p className="font-semibold text-[var(--ink-2)] text-sm">
            Chưa có ai đăng ký
          </p>
          <p className="text-xs text-[var(--ink-3)]">
            Danh sách đăng ký hiện đang trống.
          </p>
        </div>
      )}

      {!isLoading && registrations.length > 0 && (
        <div className="divide-y divide-[var(--rule)] max-h-[50dvh] overflow-y-auto overscroll-contain">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar
                  src={reg.creatorAvatarUrl}
                  name={reg.creatorDisplayName ?? "?"}
                  size="sm"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[var(--ink-1)] truncate">
                    {reg.creatorDisplayName}
                  </p>
                  <p className="text-xs text-[var(--ink-3)] font-mono tabular-nums">
                    {reg.createdAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {reg.proofUrl && (
                  <a
                    href={reg.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Xem minh chứng của ${reg.creatorDisplayName}`}
                    className="p-2 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] transition-colors"
                    title="Xem minh chứng"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                {reg.status === ActivityRegistrationStatus.PENDING ? (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApprove(reg.id as ID)}
                      aria-label={`Phê duyệt ${reg.creatorDisplayName}`}
                      className="p-2 rounded-[var(--r-md)] text-[var(--green-text)] bg-[var(--green-fill)] border border-[var(--green-border)] hover:opacity-85 transition-opacity disabled:opacity-50"
                      title="Duyệt"
                      disabled={processingId !== null}
                    >
                      {processingId === reg.id &&
                      processingAction === "approve" ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(reg.id as ID)}
                      aria-label={`Từ chối ${reg.creatorDisplayName}`}
                      className="p-2 rounded-[var(--r-md)] text-[var(--red-text)] bg-[var(--red-fill)] border border-[var(--red-border)] hover:opacity-85 transition-opacity disabled:opacity-50"
                      title="Từ chối"
                      disabled={processingId !== null}
                    >
                      {processingId === reg.id &&
                      processingAction === "reject" ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ) : (
                  <StatusPill status={reg.status} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && registrations.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--rule)] grid grid-cols-3 gap-2.5 text-center">
          {[
            {
              label: "Đã duyệt",
              count: registrations.filter(
                (r) => r.status === ActivityRegistrationStatus.APPROVED,
              ).length,
              color: "text-[var(--green-text)]",
            },
            {
              label: "Chờ duyệt",
              count: pendingCount,
              color: "text-[var(--amber-text)]",
            },
            {
              label: "Từ chối",
              count: registrations.filter(
                (r) => r.status === ActivityRegistrationStatus.REJECTED,
              ).length,
              color: "text-[var(--red-text)]",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] py-2.5"
            >
              <p className={`font-mono font-bold text-lg tabular-nums ${s.color}`}>
                {s.count}
              </p>
              <p className="text-xs text-[var(--ink-3)]">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
