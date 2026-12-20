import React, { useEffect, useRef, useState } from "react";
import {
  MoreVertical,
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
import { Avatar, Badge, DropdownMenu } from "@shared/components/ui";
import type { ClassItems } from "@features/home/types";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  featured?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  onClick: () => void;
}

const ACCENT_BARS = [
  "bg-blue-600",
  "bg-emerald-600",
  "bg-indigo-600",
  "bg-sky-600",
  "bg-violet-600",
];

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
  featured = false,
  onEdit,
  onDelete,
  onLeave,
  onClick,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isPublic = item.privacy === ClassPrivacy.PUBLIC;
  const isPending = item.status === ClassStatus.PENDING_REQUEST;
  const accentIdx = Number.isFinite(Number(item.id)) ? Math.abs(Number(item.id)) % ACCENT_BARS.length : 0;

  const handleCopyCode = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(item.code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard permission denied — ignore silently
    }
  };

  const menuItems = isAdmin
    ? [
        {
          id: "edit",
          label: "Chỉnh sửa",
          icon: <Edit2 size={15} />,
          onSelect: onEdit,
        },
        {
          id: "delete",
          label: "Xóa lớp",
          icon: <Trash2 size={15} />,
          variant: "danger" as const,
          onSelect: onDelete,
        },
      ]
    : [
        {
          id: "leave",
          label: "Rời lớp",
          icon: <LogOut size={15} />,
          variant: "danger" as const,
          onSelect: onLeave,
        },
      ];

  return (
    <article
      className={[
        "group hover-lift relative rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] flex flex-col justify-between overflow-visible",
        featured ? "md:col-span-2" : "",
      ].join(" ")}
    >
      {/* Subtle top semantic color bar */}
      <div
        aria-hidden="true"
        className={`h-1 w-full rounded-t-[var(--r-xl)] ${ACCENT_BARS[accentIdx]}`}
      />

      <div className="p-5 flex flex-col flex-1 justify-between gap-5">
        <div>
          {/* Top row: Code + Privacy + Menu */}
          <div className="flex items-center justify-between gap-2 mb-3.5 relative z-10">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã lớp"
                aria-label={`Sao chép mã lớp ${item.code}`}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--r-sm)] font-mono text-[11px] font-semibold tracking-wider uppercase tabular-nums bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule-md)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-[border-color,color,transform] duration-140 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span>{item.code}</span>
                {copied ? (
                  <Check size={11} className="text-[var(--green)]" aria-hidden="true" />
                ) : (
                  <Copy size={11} className="opacity-65" aria-hidden="true" />
                )}
              </button>

              <Badge variant={isPublic ? "success" : "warning"}>
                {isPublic ? (
                  <Globe size={11} aria-hidden="true" />
                ) : (
                  <Lock size={11} aria-hidden="true" />
                )}
                {isPublic ? "Công khai" : "Riêng tư"}
              </Badge>
            </div>

            <DropdownMenu
              align="right"
              menuClassName="w-40"
              trigger={({ onClick: toggle, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                <button
                  type="button"
                  onClick={toggle}
                  aria-expanded={expanded}
                  aria-haspopup={haspopup}
                  aria-label="Tùy chọn lớp học"
                  className="p-1.5 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <MoreVertical size={17} aria-hidden="true" />
                </button>
              )}
              items={menuItems}
            />
          </div>

          {/* Clickable title + description (keyboard accessible stretched link button) */}
          <div className="space-y-1.5 min-w-0">
            <h3 className="text-base sm:text-[17px] font-bold text-[var(--ink-1)] leading-snug">
              <button
                type="button"
                onClick={onClick}
                className="text-left w-full hover:text-[var(--primary)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)] line-clamp-1 after:content-[''] after:absolute after:inset-0 after:rounded-[var(--r-xl)]"
              >
                {item.name}
              </button>
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed line-clamp-2 min-h-[2.5rem]">
              {item.description ||
                "Không gian lưu trữ tài liệu, bài tập và trao đổi cùng lớp học."}
            </p>
          </div>
        </div>

        {/* Footer: Owner + Status/Action */}
        <div className="pt-3.5 border-t border-[var(--rule)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar
              src={item.owner_avatar_url ?? undefined}
              name={item.owner_display_name || "Quản trị viên"}
              size="sm"
            />
            <div className="min-w-0">
              <p className="text-[11px] text-[var(--ink-3)] leading-none">
                Trưởng nhóm
              </p>
              <p className="text-xs font-semibold text-[var(--ink-1)] truncate mt-0.5">
                {item.owner_display_name || "Quản trị viên"}
              </p>
            </div>
          </div>

          {isPending ? (
            <Badge variant="warning" size="md">
              <Clock size={12} aria-hidden="true" />
              Chờ duyệt
            </Badge>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] text-[var(--ink-1)] text-xs font-semibold group-hover:bg-[var(--primary-solid)] group-hover:text-white transition-[background-color,color] duration-150 shrink-0"
            >
              <span>Vào lớp</span>
              <ArrowUpRight size={14} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
