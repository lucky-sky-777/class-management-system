import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import { Icons } from "@/components/lg";
import { cn } from "@/lib/cn";
import { useHome } from "@features/home/hooks/useHome";
import { ClassPrivacy } from "@shared/domain/enums";
import { Badge } from "@shared/components/ui";

const CLASS_TABS = [
  { path: "document", label: "Tài liệu", icon: Icons.Folder },
  { path: "diagram", label: "Sơ đồ & Điểm danh", icon: Icons.Map },
  { path: "absent", label: "Nghỉ phép", icon: Icons.Clock },
  { path: "emulation", label: "Thi đua", icon: Icons.Trophy },
  { path: "fund", label: "Quỹ lớp", icon: Icons.Wallet },
  { path: "activity", label: "Hoạt động", icon: Icons.Calendar },
  { path: "members", label: "Thành viên", icon: Icons.Users },
] as const;

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const { classes } = useHome();
  const currentClass = (classes || []).find((c) => String(c.id) === classId);

  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyCode = async () => {
    if (!currentClass?.code) return;
    try {
      await navigator.clipboard.writeText(currentClass.code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard denied silently
    }
  };

  const isPublic = currentClass?.privacy === ClassPrivacy.PUBLIC;

  return (
    <div className="space-y-5">
      <div className="border-b border-hairline">
        {currentClass && (
          <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-ui-title-2 text-ink">
                  {currentClass.name}
                </span>
                <Badge variant={isPublic ? "success" : "warning"}>
                  {isPublic ? "Công khai" : "Riêng tư"}
                </Badge>
              </div>
              {currentClass.description && (
                <p className="mt-0.5 line-clamp-1 max-w-measure text-ui-callout text-ink-2">
                  {currentClass.description}
                </p>
              )}
            </div>

            {currentClass.code && (
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã lớp"
                aria-label={`Sao chép mã lớp ${currentClass.code}`}
                className="inline-flex shrink-0 self-start items-center gap-1.5 rounded-ui-control border border-hairline-strong bg-surface px-2.5 py-1.5 font-mono text-ui-caption tabular-nums text-ink transition-colors duration-fast hover:bg-surface-2 sm:self-auto"
              >
                <span className="text-ink-2">Mã lớp:</span>
                <span className="font-semibold text-ink">{currentClass.code}</span>
                {copied ? (
                  <Icons.Check size={13} className="text-success-text" />
                ) : (
                  <Icons.Clipboard size={13} className="text-ink-3" />
                )}
              </button>
            )}
          </div>
        )}

        <nav
          aria-label="Phân khu lớp học"
          className="no-scrollbar -mb-px flex items-center gap-1 overflow-x-auto"
        >
          {CLASS_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.path}
                to={`/class/${classId}/${tab.path}`}
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-ui-callout font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-strong",
                    isActive
                      ? "font-semibold text-ink"
                      : "text-ink-2 hover:text-ink",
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

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
