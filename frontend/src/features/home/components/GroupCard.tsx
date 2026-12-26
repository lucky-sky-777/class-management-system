import React, { useEffect, useRef, useState } from "react";
import { Icons } from "@shared/components/icons";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import { Avatar, Badge, Card, DropdownMenu } from "@shared/components/ui";
import type { ClassItems } from "@features/home/types";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  isOwner?: boolean;
  isPinned?: boolean;
  viewMode?: "grid" | "list";
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  onTogglePin?: () => void;
  onClick: () => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
  isOwner = false,
  isPinned = false,
  viewMode = "grid",
  onEdit,
  onDelete,
  onLeave,
  onTogglePin,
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

  const menuItems = [
    ...(onTogglePin
      ? [
          {
            id: "pin",
            label: isPinned ? "Bỏ ghim nhóm" : "Ghim lên đầu",
            icon: isPinned ? <Icons.BookmarkFilled size={15} /> : <Icons.Bookmark size={15} />,
            onSelect: onTogglePin,
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            id: "edit",
            label: "Chỉnh sửa thông tin",
            icon: <Icons.Edit size={15} />,
            onSelect: onEdit,
          },
          ...(isOwner
            ? [
                {
                  id: "delete",
                  label: "Xóa nhóm",
                  icon: <Icons.Trash size={15} />,
                  variant: "danger" as const,
                  onSelect: onDelete,
                },
              ]
            : []),
        ]
      : [
          {
            id: "leave",
            label: "Rời nhóm",
            icon: <Icons.LogOut size={15} />,
            variant: "danger" as const,
            onSelect: onLeave,
          },
        ]),
  ];

  const menuTrigger = (
    <DropdownMenu
      align="right"
      trigger={({ onClick: toggle, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={expanded}
          aria-haspopup={haspopup}
          aria-label="Tùy chọn nhóm học"
          className="lg-press lg-hit inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-3 transition-colors duration-fast hover:bg-ink/[0.06] hover:text-ink"
        >
          <Icons.MoreVertical size={17} />
        </button>
      )}
      items={menuItems}
    />
  );

  if (viewMode === "list") {
    return (
      <div className="group flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-ink/[0.02] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="grid size-10 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle text-ink-2">
            {isPending ? <Icons.Lock size={18} /> : <Icons.BookOpen size={18} />}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClick}
                className="cursor-pointer truncate text-left text-ui-headline text-ink hover:text-accent-strong"
              >
                {item.name}
              </button>
              {isPinned && (
                <Icons.BookmarkFilled
                  size={13}
                  title="Đã ghim"
                  className="shrink-0 text-accent-strong"
                />
              )}
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã nhóm"
                aria-label={`Sao chép mã nhóm ${item.code}`}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-ui-caption tabular-nums text-ink-2 hover:text-ink"
              >
                <span>{item.code}</span>
                {copied ? (
                  <Icons.Check size={11} className="text-success-text" />
                ) : (
                  <Icons.Clipboard size={11} className="text-ink-3" />
                )}
              </button>
              <Badge variant={isPublic ? "success" : "warning"}>
                {isPublic ? "Công khai" : "Riêng tư"}
              </Badge>
              {isPending && (
                <Badge variant="warning" dot>
                  Chờ duyệt
                </Badge>
              )}
            </div>
            <p className="line-clamp-1 text-ui-caption text-ink-2">
              {item.description ||
                "Không gian lưu trữ tài liệu, bài tập và trao đổi cùng nhóm học."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <div className="flex items-center gap-2 text-xs text-ink-2">
            <Avatar
              src={item.owner_avatar_url ?? undefined}
              name={item.owner_display_name || "Quản trị viên"}
              size="xs"
            />
            <span className="max-w-32 truncate">
              {item.owner_display_name || "Quản trị viên"}
            </span>
          </div>
          {!isPending && (
            <button
              type="button"
              onClick={onClick}
              className="inline-flex cursor-pointer items-center gap-1 rounded-ui-control px-2.5 py-1.5 text-xs font-medium text-accent-strong hover:bg-accent/[0.1]"
            >
              <span>Vào nhóm</span>
              <Icons.ArrowRight size={13} />
            </button>
          )}
          {menuTrigger}
        </div>
      </div>
    );
  }

  return (
    <Card
      as="article"
      interactive
      padded
      className="group relative flex flex-col justify-between gap-5"
    >
      <div>
        <div className="relative z-10 mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã nhóm"
              aria-label={`Sao chép mã nhóm ${item.code}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-canvas-subtle px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-ink-2 transition-colors hover:border-hairline-strong hover:text-ink"
            >
              <span>{item.code}</span>
              {copied ? (
                <Icons.Check size={11} className="text-success-text" />
              ) : (
                <Icons.Clipboard size={11} className="text-ink-3" />
              )}
            </button>

            <Badge variant={isPublic ? "success" : "warning"}>
              {isPublic ? "Công khai" : "Riêng tư"}
            </Badge>
          </div>

          {menuTrigger}
        </div>

        <div className="min-w-0 space-y-1.5">
          <h3 className="flex items-center gap-1.5 text-ui-title-3 text-ink">
            <button
              type="button"
              onClick={onClick}
              className="line-clamp-1 min-w-0 flex-1 cursor-pointer text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] focus-visible:outline-none group-hover:text-accent-strong"
            >
              {item.name}
            </button>
            {isPinned && (
              <Icons.BookmarkFilled
                size={14}
                title="Đã ghim"
                className="relative z-10 shrink-0 text-accent-strong"
              />
            )}
          </h3>
          <p className="line-clamp-2 min-h-10 text-ui-callout leading-relaxed text-ink-2">
            {item.description ||
              "Không gian lưu trữ tài liệu, bài tập và trao đổi cùng nhóm học."}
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
            <p className="text-[11px] leading-none text-ink-3">Trưởng nhóm</p>
            <p className="mt-1 truncate text-xs font-medium text-ink">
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
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-2 transition-colors group-hover:text-accent-strong"
          >
            <span>Vào nhóm</span>
            <Icons.ArrowUpRight size={14} />
          </span>
        )}
      </div>
    </Card>
  );
};
