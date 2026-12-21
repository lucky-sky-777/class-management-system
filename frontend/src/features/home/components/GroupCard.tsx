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
  featured?: boolean;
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
  featured = false,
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
    navigator.clipboard.writeText(item.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article
      className={`group relative surface-card p-5 flex flex-col justify-between transition-[border-color,box-shadow] duration-150 hover:border-[var(--rule-lg)] hover:shadow-[var(--shadow-sm)] ${
        featured ? "md:col-span-2" : "col-span-1"
      }`}
    >
      <div>
        {/* Top metadata row */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã nhóm"
              aria-label={`Sao chép mã nhóm ${item.code}`}
              className="inline-flex items-center gap-1.5 h-6 px-2 rounded-[6px] bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)] transition-colors active:scale-95"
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
              aria-label={`Tùy chọn cho ${item.name}`}
              aria-expanded={isOpenMenu}
              className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <MoreHorizontal size={17} />
            </button>

            {isOpenMenu ? (
              <div
                role="menu"
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 mt-1 w-40 lg-glass-thick border border-[var(--rule-md)] rounded-[12px] shadow-[var(--shadow-md)] p-1 z-popover animate-popover-in"
              >
                {isAdmin ? (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onEdit}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-[8px] text-[13px] text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] text-left"
                    >
                      <Edit2 size={14} className="text-[var(--ink-3)]" aria-hidden="true" />
                      Chỉnh sửa
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onDelete}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-[8px] text-[13px] text-[var(--red-text)] hover:bg-[var(--red-fill)] text-left"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Xóa nhóm
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={onLeave}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-[8px] text-[13px] text-[var(--red-text)] hover:bg-[var(--red-fill)] text-left"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Rời nhóm
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Title & description */}
        <button
          type="button"
          onClick={onClick}
          className="text-left w-full space-y-1.5"
        >
          <h3 className="text-[16px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] tracking-[-0.015em] leading-snug line-clamp-1 transition-colors">
            {item.name}
          </h3>
          <p className="text-[13px] text-[var(--ink-2)] leading-relaxed line-clamp-2 min-h-[2.6em]">
            {item.description ||
              "Không gian lưu trữ tài liệu, thảo luận và quản lý thành viên."}
          </p>
        </button>
      </div>

      {/* Footer: owner + enter action */}
      <div className="mt-5 pt-3.5 border-t border-[var(--rule)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar
            src={item.owner_avatar_url || ""}
            name={item.owner_display_name || "Quản trị viên"}
            size="xs"
          />
          <span className="text-[12.5px] text-[var(--ink-2)] truncate">
            {item.owner_display_name || "Quản trị viên"}
          </span>
        </div>

        {isPending ? (
          <Badge tone="warning">
            <Clock size={11} aria-hidden="true" />
            <span>Chờ duyệt</span>
          </Badge>
        ) : (
          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ink-1)] hover:text-[var(--accent-text)] transition-colors shrink-0"
          >
            <span>Mở nhóm</span>
            <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};
