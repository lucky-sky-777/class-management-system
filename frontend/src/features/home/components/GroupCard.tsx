import React from "react";
import {
  MoreVertical,
  ArrowRight,
  Edit2,
  Trash2,
  LogOut,
  Lock,
  Globe,
} from "lucide-react";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Avatar } from "@shared/components/ui/Avatar";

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
  const isPublic = item.privacy === ClassPrivacy.PUBLIC;

  return (
    <div
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      className="group bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] overflow-visible shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-md)] hover:border-[var(--rule-md)] hover-lift transition-[border-color,box-shadow,transform] duration-150 cursor-pointer flex flex-col h-full min-h-[210px] text-left"
    >
      {/* Top Accent Strip */}
      <div
        className={`h-1.5 w-full rounded-t-[var(--r-xl)] ${
          isPublic ? "bg-[var(--primary)]" : "bg-[var(--ink-3)]"
        }`}
      />

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {/* Header Row: Title + Menu */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-[var(--r-sm)] bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)]">
                  {item.code}
                </span>
                <span
                  className={`pill text-[11px] py-0.5 px-2 ${
                    isPublic ? "pill-green" : "pill-amber"
                  }`}
                >
                  {isPublic ? (
                    <Globe size={11} aria-hidden="true" />
                  ) : (
                    <Lock size={11} aria-hidden="true" />
                  )}
                  {isPublic ? "Công khai" : "Riêng tư"}
                </span>
              </div>

              <h3 className="font-sans font-semibold text-base text-[var(--ink-1)] leading-snug line-clamp-2 group-hover:text-[var(--primary-text)] transition-colors">
                {item.name}
              </h3>
            </div>

            {/* 3-dot Menu */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={onToggleMenu}
                aria-label={`Tùy chọn lớp ${item.name}`}
                aria-expanded={isOpenMenu}
                aria-haspopup="menu"
                className="p-1.5 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center"
              >
                <MoreVertical size={16} />
              </button>

              {isOpenMenu && (
                <div
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1.5 w-44 origin-top-right bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-lg)] shadow-[var(--shadow-lg)] py-1 z-[220] animate-scale-in"
                >
                  {isAdmin ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={onEdit}
                        className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm font-medium text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors text-left"
                      >
                        <Edit2 size={14} aria-hidden="true" /> Chỉnh sửa
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={onDelete}
                        className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm font-medium text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors text-left"
                      >
                        <Trash2 size={14} aria-hidden="true" /> Xóa lớp
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onLeave}
                      className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm font-medium text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors text-left"
                    >
                      <LogOut size={14} aria-hidden="true" /> Rời lớp
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {item.status === ClassStatus.PENDING_REQUEST && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[var(--amber-text)] font-medium bg-[var(--amber-fill)] border border-[var(--amber-border)] px-2.5 py-1 rounded-[var(--r-md)]">
              <Lock size={12} aria-hidden="true" />
              <span>Đang chờ duyệt</span>
            </div>
          )}

          <p className="text-xs text-[var(--ink-2)] line-clamp-2 leading-relaxed">
            {item.description || "Nhóm chia sẻ tài liệu học tập"}
          </p>
        </div>

        {/* Footer: Owner + Action */}
        <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar
              src={item.owner_avatar_url}
              name={item.owner_display_name || "Giáo viên"}
              size="xs"
            />
            <span className="text-xs text-[var(--ink-2)] font-medium truncate">
              {item.owner_display_name || "Giáo viên"}
            </span>
          </div>

          <span className="text-xs font-semibold text-[var(--primary-text)] flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
            Vào lớp <ArrowRight size={13} aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
};
