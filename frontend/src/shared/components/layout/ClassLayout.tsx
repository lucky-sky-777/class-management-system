import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { Badge } from "@shared/components/ui";
import { useHome } from "@features/home/hooks/useHome";
import { ClassPrivacy } from "@shared/domain/enums";
import { cn } from "@/lib/cn";

const CLASS_TABS = [
  { path: "document", label: "Tài liệu", icon: Icons.Folder },
  { path: "members", label: "Thành viên", icon: Icons.Users },
  // Deprecated tabs (backend/domain/deprecated)
  // { path: "activity", label: "Hoạt động", icon: Icons.Calendar },
  // { path: "fund", label: "Quỹ lớp", icon: Icons.Wallet },
  // { path: "emulation", label: "Thi đua", icon: Icons.Trophy },
  // { path: "absent", label: "Nghỉ phép", icon: Icons.Clock },
  // { path: "diagram", label: "Sơ đồ lớp", icon: Icons.Map },
];

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const { classes } = useHome();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentClass = (classes || []).find(
    (c) => String(c.id) === String(classId),
  );
  const isPublic = currentClass?.privacy === ClassPrivacy.PUBLIC;

  const handleCopyCode = async () => {
    if (!currentClass?.code) return;
    try {
      await navigator.clipboard.writeText(currentClass.code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard denied silently
    }
  };

  return (
    <div className="space-y-6">
      {/* Class workspace header + module navigation tabs */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-ui-large-title text-ink">
                {currentClass?.name || `Nhóm học #${classId}`}
              </h1>

              {currentClass?.privacy && (
                <Badge variant={isPublic ? "success" : "warning"}>
                  {isPublic ? "Công khai" : "Riêng tư"}
                </Badge>
              )}
            </div>

            {currentClass?.description && (
              <p className="line-clamp-1 max-w-2xl text-ui-callout text-ink-2">
                {currentClass.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {currentClass?.code && (
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã nhóm"
                aria-label={`Sao chép mã nhóm ${currentClass.code}`}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-ui-control border border-hairline-strong bg-surface px-2.5 font-mono text-ui-caption font-medium tabular-nums text-ink transition-colors duration-fast hover:bg-ink/[0.04]"
              >
                <span className="text-ink-3">#</span>
                <span>{currentClass.code}</span>
                {copied ? (
                  <Icons.Check size={13} className="text-success-text" />
                ) : (
                  <Icons.Clipboard size={13} className="text-ink-3" />
                )}
              </button>
            )}

            <Link
              to="/groups"
              className="inline-flex h-8 items-center gap-1.5 rounded-ui-control border border-hairline-strong bg-surface px-2.5 text-ui-callout font-medium text-ink transition-colors duration-fast hover:bg-ink/[0.04]"
            >
              <Icons.ArrowLeft size={13} className="text-ink-2" />
              <span>Tất cả nhóm</span>
            </Link>
          </div>
        </div>

        {/* Active class workspace modules exposed via horizontal underline tabs */}
        <nav
          aria-label="Phân hệ nhóm học"
          className="no-scrollbar -mx-app flex items-center gap-1 overflow-x-auto border-b border-hairline px-app sm:mx-0 sm:px-0"
        >
          {CLASS_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={`/class/${classId}/${tab.path}`}
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-t-ui-control px-3 py-2.5 text-ui-body transition-colors duration-fast",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-inset",
                    isActive
                      ? "font-semibold text-accent-strong"
                      : "font-medium text-ink-2 hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      className={cn(
                        "shrink-0",
                        isActive ? "text-accent-strong" : "text-ink-3",
                      )}
                    />
                    <span>{tab.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-0.5 bg-accent-strong"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Active class module content */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
