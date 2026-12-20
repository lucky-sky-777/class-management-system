import React, { useEffect, useRef, useState } from "react";
import { Icons, UICard } from "@/components/lg";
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
          icon: <Icons.Edit size={16} />,
          onSelect: onEdit,
        },
        {
          id: "delete",
          label: "Xóa lớp",
          icon: <Icons.Trash size={16} />,
          variant: "danger" as const,
          onSelect: onDelete,
        },
      ]
    : [
        {
          id: "leave",
          label: "Rời lớp",
          icon: <Icons.LogOut size={16} />,
          variant: "danger" as const,
          onSelect: onLeave,
        },
      ];

  return (
    <UICard
      as="article"
      className={`group relative flex flex-col justify-between gap-5 transition-shadow duration-fast hover:shadow-elev-2 ${
        featured ? "md:col-span-2" : ""
      }`}
    >
      <div>
        <div className="relative z-raised mb-3.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              aria-label={`Sao chép mã lớp ${item.code}`}
              className="lg-press inline-flex items-center gap-1.5 rounded-ui-control bg-surface-2 px-2 py-1 font-mono text-ui-caption tabular-nums text-ink hover:bg-surface-3"
            >
              <span>{item.code}</span>
              {copied ? (
                <Icons.Check size={12} className="text-success-text" />
              ) : (
                <Icons.Clipboard size={12} className="text-ink-2" />
              )}
            </button>

            <Badge variant={isPublic ? "success" : "warning"}>
              {isPublic ? "Công khai" : "Riêng tư"}
            </Badge>
          </div>

          <DropdownMenu
            align="right"
            trigger={({ onClick: toggle, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={expanded}
                aria-haspopup={haspopup}
                aria-label="Tùy chọn lớp học"
                className="lg-toolbar__btn lg-hit"
              >
                <Icons.MoreVertical size={18} />
              </button>
            )}
            items={menuItems}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <h3 className="text-ui-title-3 text-ink">
            <button
              type="button"
              onClick={onClick}
              className="line-clamp-1 w-full text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
            >
              {item.name}
            </button>
          </h3>
          <p className="line-clamp-2 min-h-10 text-ui-callout text-ink-2">
            {item.description ||
              "Không gian lưu trữ tài liệu, bài tập và trao đổi cùng lớp học."}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar
            src={item.owner_avatar_url ?? undefined}
            name={item.owner_display_name || "Quản trị viên"}
            size="sm"
          />
          <div className="min-w-0">
            <p className="text-ui-caption leading-none text-ink-2">Trưởng nhóm</p>
            <p className="mt-0.5 truncate text-ui-callout text-ink">
              {item.owner_display_name || "Quản trị viên"}
            </p>
          </div>
        </div>

        {isPending ? (
          <Badge variant="warning" dot>
            Chờ duyệt
          </Badge>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-1 text-ui-callout font-medium text-ink-2 transition-colors duration-fast group-hover:text-accent-strong"
          >
            <span>Vào lớp</span>
            <Icons.ArrowUpRight size={14} />
          </span>
        )}
      </div>
    </UICard>
  );
};
