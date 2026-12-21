import React, { useEffect, useRef, useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import { Avatar, Badge, DropdownMenu } from "@shared/components/ui";
import type { ClassItems } from "@features/home/types";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  viewMode?: "grid" | "list";
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  onClick: () => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
  viewMode = "grid",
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
          label: "Chỉnh sửa thông tin",
          icon: <Icons.Edit size={15} />,
          onSelect: onEdit,
        },
        {
          id: "delete",
          label: "Xóa lớp học",
          icon: <Icons.Trash size={15} />,
          variant: "danger" as const,
          onSelect: onDelete,
        },
      ]
    : [
        {
          id: "leave",
          label: "Rời khỏi lớp",
          icon: <Icons.LogOut size={15} />,
          variant: "danger" as const,
          onSelect: onLeave,
        },
      ];

  if (viewMode === "list") {
    return (
      <div className="group grid grid-cols-1 items-center gap-3 px-4 py-3 transition-colors duration-fast hover:bg-surface-2/50 md:grid-cols-12 md:gap-4">
        <div className="min-w-0 md:col-span-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClick}
              className="cursor-pointer truncate text-left text-sm font-semibold text-ink hover:text-accent-strong"
            >
              {item.name}
            </button>
            {isPending && (
              <Badge variant="warning" dot>
                Chờ duyệt
              </Badge>
            )}
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-2">
            {item.description || "Không gian lưu trữ tài liệu và trao đổi nhóm."}
          </p>
        </div>

        <div className="flex items-center gap-2 md:col-span-2">
          <button
            type="button"
            onClick={handleCopyCode}
            title="Sao chép mã lớp"
            aria-label={`Sao chép mã lớp ${item.code}`}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-hairline bg-surface-2 px-2 py-1 font-mono text-xs tabular-nums text-ink hover:border-hairline-strong"
          >
            <span>{item.code}</span>
            {copied ? (
              <Icons.Check size={12} className="text-success-text" />
            ) : (
              <Icons.Clipboard size={12} className="text-ink-3" />
            )}
          </button>
        </div>

        <div className="hidden md:col-span-2 md:flex">
          <Badge variant={isPublic ? "success" : "warning"}>
            {isPublic ? "Công khai" : "Riêng tư"}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar
              src={item.owner_avatar_url ?? undefined}
              name={item.owner_display_name || "Quản trị viên"}
              size="xs"
            />
            <span className="max-w-28 truncate text-xs text-ink-2">
              {item.owner_display_name || "Quản trị viên"}
            </span>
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
                className="cm-hit grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                <Icons.MoreVertical size={16} />
              </button>
            )}
            items={menuItems}
          />
        </div>
      </div>
    );
  }

  return (
    <article
      className={cn(
        "group relative flex flex-col justify-between gap-4 rounded-[10px] border bg-surface p-4 shadow-elev-1 transition-colors duration-fast",
        isPending
          ? "border-dashed border-warning/50"
          : "border-hairline hover:border-hairline-strong hover:shadow-elev-2",
      )}
    >
      <div className="space-y-3">
        <div className="relative z-raised flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              aria-label={`Sao chép mã lớp ${item.code}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-hairline bg-surface-2 px-2 py-1 font-mono text-[11px] font-medium tabular-nums text-ink hover:border-hairline-strong"
            >
              <span>{item.code}</span>
              {copied ? (
                <Icons.Check size={12} className="text-success-text" />
              ) : (
                <Icons.Clipboard size={12} className="text-ink-3" />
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
                className="cm-hit grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                <Icons.MoreVertical size={16} />
              </button>
            )}
            items={menuItems}
          />
        </div>

        <div className="min-w-0 space-y-1">
          <h3 className="text-base font-semibold text-ink">
            <button
              type="button"
              onClick={onClick}
              className="line-clamp-1 w-full cursor-pointer text-left after:absolute after:inset-0 after:rounded-[10px] after:content-[''] group-hover:text-accent-strong"
            >
              {item.name}
            </button>
          </h3>
          <p className="line-clamp-2 min-h-9 text-xs leading-relaxed text-ink-2">
            {item.description ||
              "Không gian lưu trữ tài liệu, bài tập và trao đổi cùng lớp học."}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar
            src={item.owner_avatar_url ?? undefined}
            name={item.owner_display_name || "Quản trị viên"}
            size="sm"
          />
          <div className="min-w-0">
            <p className="text-[11px] leading-none text-ink-3">Trưởng nhóm</p>
            <p className="mt-0.5 truncate text-xs font-medium text-ink">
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
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-2 transition-colors duration-fast group-hover:text-accent-strong"
          >
            <span>Vào lớp</span>
            <Icons.ArrowUpRight size={13} />
          </span>
        )}
      </div>
    </article>
  );
};
