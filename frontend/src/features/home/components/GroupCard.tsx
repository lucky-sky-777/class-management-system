import React, { useState } from "react";
import { Badge, Button, Icons, Menu, UICard } from "@/components/lg";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Avatar } from "@shared/components/ui/Avatar";
import { cn } from "@/lib/cn";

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
  const isPublic = item.privacy === ClassPrivacy.PUBLIC;
  const isPending = item.status === ClassStatus.PENDING_REQUEST;

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const menuItems = isAdmin
    ? [
        { label: "Chỉnh sửa", icon: <Icons.Edit size={16} />, onSelect: onEdit },
        {
          label: "Xóa lớp",
          icon: <Icons.Trash size={16} />,
          destructive: true,
          separatorBefore: true,
          onSelect: onDelete,
        },
      ]
    : [
        {
          label: "Rời lớp",
          icon: <Icons.LogOut size={16} />,
          destructive: true,
          onSelect: onLeave,
        },
      ];

  return (
    <UICard
      as="article"
      className={cn(
        "group flex cursor-pointer flex-col justify-between transition-colors hover:bg-ink/[0.015]",
        featured && "md:col-span-2",
      )}
    >
      <div onClick={onClick} className="flex flex-1 flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              className="lg-press inline-flex h-6 items-center gap-1 rounded-pill bg-surface-2 px-2.5 text-ui-caption tabular-nums text-ink-2 transition-colors hover:text-ink"
            >
              <span>{item.code}</span>
              {copied ? <Icons.Check size={12} /> : <Icons.Copy size={12} />}
            </button>

            <Badge tone={isPublic ? "success" : "warning"} dot={false}>
              {isPublic ? "Cộng đồng" : "Nhóm kín"}
            </Badge>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <Menu
              label="Tùy chọn lớp"
              align="end"
              trigger={(props) => (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-ui"
                  aria-label="Tùy chọn lớp"
                  {...props}
                >
                  <Icons.More size={18} />
                </Button>
              )}
              items={menuItems}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="line-clamp-1 text-ui-title-3 text-ink transition-colors group-hover:text-accent-strong">
            {item.name}
          </h3>
          <p className="line-clamp-2 text-ui-callout text-ink-2">
            {item.description ||
              "Không gian lưu trữ tài liệu, bài tập và thảo luận nhóm."}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-hairline pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar
              src={item.owner_avatar_url ?? ""}
              name={item.owner_display_name || "Quản trị viên"}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-ui-subhead text-ink">
                {item.owner_display_name || "Quản trị viên"}
              </p>
              <p className="text-ui-caption text-ink-2">Trưởng nhóm</p>
            </div>
          </div>

          {isPending ? (
            <Badge tone="warning">Chờ duyệt</Badge>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 text-ui-subhead font-medium text-ink-2 transition-colors group-hover:text-accent-strong">
              <span>Vào lớp</span>
              <Icons.ArrowUpRight size={14} />
            </span>
          )}
        </div>
      </div>
    </UICard>
  );
};
