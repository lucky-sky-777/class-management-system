import { useState } from "react";
import { CircleX, Check, X, Shield } from "lucide-react";
import { useParams } from "react-router-dom";
import { memberAPI } from "@features/member/api";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Avatar } from "@shared/components/ui/Avatar";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";

interface MemberItemProps {
  member: Member & {
    user_display_name?: string;
    avatar_url?: string;
    user_avatar_url?: string;
    joined_at?: string;
  };
  myRole: MemberRole | "OWNER";
  onKick?: (userId: number) => void;
  onManagePermissions?: (member: Member) => void;
  isPending?: boolean;
  onRefresh?: (silent?: boolean) => void;
}

const PERMISSION_LABELS: Record<string, string> = {
  MANAGE_ACTIVITY: "Duyệt sự kiện",
  MANAGE_POINT: "Quyền ghi điểm",
  MANAGE_FUND: "Quyền thủ quỹ",
  MANAGE_ABSENCE_REQUEST: "Duyệt phép",
  MANAGE_GROUP: "Quyền nhân sự",
};

export const MemberItem = ({
  member,
  myRole,
  onKick,
  onManagePermissions,
  isPending,
  onRefresh,
}: MemberItemProps) => {
  const { classId } = useParams<{ classId: string }>();
  const showToast = useToastStore((state) => state.showToast);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  const name = member.displayName || member.user_display_name || "Thành viên";
  const avatarSrc = member.user_avatar_url || member.avatar_url;
  const joinedDate = member.joinedAt || member.joined_at;

  const handleApprove = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.approveRequest(classId!, member.requestId);
      showToast("Đã duyệt thành viên!", ToastType.SUCCESS);
      onRefresh?.(true);
    } catch {
      showToast("Lỗi duyệt thành viên.", ToastType.ERROR);
    }
  };

  const handleReject = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.rejectRequest(classId!, member.requestId);
      showToast("Đã từ chối yêu cầu.", ToastType.INFO);
      onRefresh?.(true);
    } catch {
      showToast("Có lỗi xảy ra.", ToastType.ERROR);
    } finally {
      setConfirmRejectOpen(false);
    }
  };

  return (
    <>
      <div className="group flex items-center justify-between gap-3 py-3 px-4 hover:bg-[var(--bg-surface-2)] transition-colors">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <Avatar src={avatarSrc} name={name} size="md" />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--ink-1)] leading-snug break-words">
              {name}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              {joinedDate && (
                <span className="text-xs text-[var(--ink-3)] tabular-nums whitespace-nowrap">
                  {isPending ? "Yêu cầu: " : "Tham gia: "}
                  {joinedDate}
                </span>
              )}

              {member.role !== "CLASS_MEMBER" && !isPending && (
                <span className="pill pill-blue text-[11px] py-0 px-2">
                  {member.role === "OWNER" ? "Chủ lớp" : "Quản trị viên"}
                </span>
              )}

              {Array.isArray(member.permissions) &&
                member.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="pill pill-info text-[11px] py-0 px-2"
                    title={PERMISSION_LABELS[perm] || perm}
                  >
                    {PERMISSION_LABELS[perm] || perm.replace("MANAGE_", "")}
                  </span>
                ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
          {isPending ? (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleApprove}
                aria-label={`Phê duyệt ${name}`}
                title="Phê duyệt"
                className="p-2 bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--green-border)] rounded-[var(--r-md)] hover:opacity-85 transition-opacity min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                onClick={() => setConfirmRejectOpen(true)}
                aria-label={`Từ chối ${name}`}
                title="Từ chối"
                className="p-2 bg-[var(--red-fill)] text-[var(--red-text)] border border-[var(--red-border)] rounded-[var(--r-md)] hover:opacity-85 transition-opacity min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            (myRole === "OWNER" || myRole === "CLASS_ADMIN") &&
            member.role !== "OWNER" && (
              <>
                <button
                  type="button"
                  onClick={() => onManagePermissions?.(member)}
                  aria-label={`Phân quyền chi tiết cho ${name}`}
                  title="Phân quyền chi tiết"
                  className="p-2 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] rounded-[var(--r-md)] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  <Shield size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => onKick?.(member.userId)}
                  aria-label={`Xóa ${name} khỏi lớp`}
                  title="Xóa khỏi lớp"
                  className="p-2 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  <CircleX size={17} />
                </button>
              </>
            )
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmRejectOpen}
        onClose={() => setConfirmRejectOpen(false)}
        onConfirm={handleReject}
        title="Từ chối yêu cầu"
        description={`Bạn có chắc muốn từ chối yêu cầu tham gia lớp của ${name}?`}
        confirmText="Từ chối"
        variant="danger"
      />
    </>
  );
};
