import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icons } from "@/components/lg";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import { Avatar, Badge, DropdownMenu } from "@shared/components/ui";
import type { ClassItems } from "@features/home/types";

interface GroupCardProps {
  item: ClassItems;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  onClick: () => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  item,
  isAdmin,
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
          icon: <Icons.Edit size={16} />,
          onSelect: onEdit,
        },
        {
          id: "delete",
          label: "Xóa lớp học",
          icon: <Icons.Trash size={16} />,
          variant: "danger" as const,
          onSelect: onDelete,
        },
      ]
    : [
        {
          id: "leave",
          label: "Rời lớp học",
          icon: <Icons.LogOut size={16} />,
          variant: "danger" as const,
          onSelect: onLeave,
        },
      ];

  return (
    <article className="group flex flex-col justify-between rounded-ui-card border border-hairline bg-surface p-4 transition-colors duration-fast hover:border-hairline-strong">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              aria-label={`Sao chép mã lớp ${item.code}`}
              className="inline-flex items-center gap-1 rounded-ui-control bg-surface-2 px-2 py-0.5 font-mono text-ui-caption tabular-nums text-ink hover:bg-surface-3"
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

            {isPending && (
              <Badge variant="warning" dot>
                Chờ duyệt
              </Badge>
            )}
          </div>

          <DropdownMenu
            align="right"
            trigger={({ onClick: toggle, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={expanded}
                aria-haspopup={haspopup}
                aria-label={`Tùy chọn cho lớp ${item.name}`}
                className="ws-icon-btn lg-hit -mr-1.5"
              >
                <Icons.MoreVertical size={16} />
              </button>
            )}
            items={menuItems}
          />
        </div>

        <div className="min-w-0 space-y-1">
          <h3 className="text-ui-title-3 text-ink">
            <button
              type="button"
              onClick={onClick}
              className="line-clamp-1 w-full text-left hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {item.name}
            </button>
          </h3>
          <p className="line-clamp-2 min-h-9 text-ui-callout text-ink-2">
            {item.description ||
              "Không gian lưu trữ tài liệu, điểm danh và quản lý hoạt động lớp."}
          </p>
        </div>

        <div className="flex items-center gap-2 text-ui-caption text-ink-2">
          <Avatar
            src={item.owner_avatar_url ?? undefined}
            name={item.owner_display_name || "Quản trị viên"}
            size="xs"
          />
          <span className="truncate">
            Trưởng nhóm:{" "}
            <strong className="font-medium text-ink">
              {item.owner_display_name || "Quản trị viên"}
            </strong>
          </span>
        </div>
      </div>

      {!isPending ? (
        <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-hairline pt-3">
          <Link
            to={`/class/${item.id}/document`}
            className="inline-flex items-center gap-1 rounded-ui-control px-2 py-1 text-ui-caption font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Icons.Folder size={13} />
            <span>Tài liệu</span>
          </Link>
          <Link
            to={`/class/${item.id}/diagram`}
            className="inline-flex items-center gap-1 rounded-ui-control px-2 py-1 text-ui-caption font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Icons.Map size={13} />
            <span>Điểm danh</span>
          </Link>
          <Link
            to={`/class/${item.id}/fund`}
            className="inline-flex items-center gap-1 rounded-ui-control px-2 py-1 text-ui-caption font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Icons.Wallet size={13} />
            <span>Quỹ lớp</span>
          </Link>
          <Link
            to={`/class/${item.id}/activity`}
            className="ml-auto inline-flex items-center gap-0.5 rounded-ui-control px-2 py-1 text-ui-caption font-medium text-accent-strong hover:bg-accent/8"
          >
            <span>Vào lớp</span>
            <Icons.ChevronRight size={13} />
          </Link>
        </div>
      ) : (
        <div className="mt-4 border-t border-hairline pt-3 text-ui-caption text-ink-2">
          Đang chờ trưởng nhóm phê duyệt yêu cầu tham gia.
        </div>
      )}
    </article>
  );
};
