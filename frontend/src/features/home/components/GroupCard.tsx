import React, { useState } from "react";
import {
  MoreHorizontal,
  ArrowUpRight,
  Edit2,
  Trash2,
  LogOut,
  Clock,
  Lock,
  Globe,
  Check,
  Copy,
} from "lucide-react";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Avatar } from "@shared/components/ui/Avatar";
import { Badge } from "@shared/components/ui/Badge";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  isOpenMenu: boolean;
  onToggleMenu: (e: React.MouseEvent) => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onLeave: (e: React.MouseEvent) => void;
  onClick: () => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
  isOpenMenu,
  onToggleMenu,
  onEdit,
  onDelete,
  onLeave,
  onClick,
}) => {
  const [copied, setCopied] = useState(false);
  const isPublic = item.privacy === ClassPrivacy.PUBLIC;
  const isPending = item.status === ClassStatus.PENDING_REQUEST;

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard?.writeText(item.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="group relative bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl p-5 flex flex-col justify-between gap-5 ui-card-hover"
    >
      <div className="space-y-3.5">
        {/* Top Row: Code + Privacy + Overflow Menu */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              aria-label={`Sao chép mã lớp ${item.code}`}
              className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--ink-2)] font-mono text-[11px] font-medium tracking-wide transition-colors"
            >
              <span>{item.code}</span>
              {copied ? (
                <Check size={11} className="text-[var(--green-text)]" aria-hidden="true" />
              ) : (
                <Copy size={11} className="text-[var(--ink-3)]" aria-hidden="true" />
              )}
            </button>

            <Badge tone="neutral">
              {isPublic ? (
                <Globe size={11} aria-hidden="true" />
              ) : (
                <Lock size={11} aria-hidden="true" />
              )}
              <span>{isPublic ? "Công khai" : "Riêng tư"}</span>
            </Badge>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onToggleMenu}
              aria-label="Tùy chọn lớp học"
              aria-haspopup="menu"
              aria-expanded={isOpenMenu}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <MoreHorizontal size={17} aria-hidden="true" />
            </button>

            {isOpenMenu ? (
              <div
                role="menu"
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 mt-1 w-40 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[12px] shadow-[var(--shadow-lg)] p-1 z-50 animate-ui-popover"
              >
                {isAdmin ? (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onEdit}
                      className="flex items-center gap-2 w-full px-3 py-2 text-[13px] font-medium text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[8px] text-left transition-colors"
                    >
                      <Edit2 size={14} className="text-[var(--ink-3)]" aria-hidden="true" />
                      Chỉnh sửa
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onDelete}
                      className="flex items-center gap-2 w-full px-3 py-2 text-[13px] font-medium text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[8px] text-left transition-colors"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Xóa lớp
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={onLeave}
                    className="flex items-center gap-2 w-full px-3 py-2 text-[13px] font-medium text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[8px] text-left transition-colors"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Rời lớp
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Clickable Body */}
        <button
          type="button"
          onClick={onClick}
          className="text-left w-full space-y-1.5 group/title"
        >
          <h3 className="text-[16px] font-semibold text-[var(--ink-1)] group-hover/title:text-[var(--primary-text)] leading-snug line-clamp-1 transition-colors">
            {item.name}
          </h3>
          <p className="text-[13px] text-[var(--ink-2)] leading-5 line-clamp-2">
            {item.description || "Không gian lưu trữ tài liệu và thảo luận nhóm."}
          </p>
        </button>
      </div>

      {/* Footer: Owner + Open Action */}
      <div className="pt-3.5 border-t border-[var(--rule)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar
            src={item.owner_avatar_url}
            name={item.owner_display_name || "Quản trị viên"}
            size="xs"
          />
          <span className="text-[12px] text-[var(--ink-2)] truncate">
            {item.owner_display_name || "Quản trị viên"}
          </span>
        </div>

        {isPending ? (
          <Badge tone="warning" dot>
            <Clock size={11} aria-hidden="true" />
            <span>Chờ duyệt</span>
          </Badge>
        ) : (
          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ink-1)] hover:text-[var(--primary-text)] shrink-0 transition-colors"
          >
            <span>Mở lớp</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
