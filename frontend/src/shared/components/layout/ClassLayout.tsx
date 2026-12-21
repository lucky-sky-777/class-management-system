import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { useHome } from "@features/home/hooks/useHome";
import { ClassPrivacy, ClassStatus } from "@shared/domain/enums";
import { Badge, DropdownMenu } from "@shared/components/ui";

const CLASS_MODULES = [
  { path: "document", label: "Tài liệu", icon: Icons.Folder },
  { path: "members", label: "Thành viên", icon: Icons.Users },
  { path: "activity", label: "Hoạt động", icon: Icons.Calendar },
  { path: "absent", label: "Nghỉ phép", icon: Icons.Clock },
  { path: "fund", label: "Quỹ lớp", icon: Icons.Wallet },
  { path: "emulation", label: "Thi đua", icon: Icons.Trophy },
  { path: "diagram", label: "Sơ đồ lớp", icon: Icons.Map },
] as const;

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const navigate = useNavigate();
  const { classes } = useHome();

  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const joinedClasses = useMemo(
    () => (classes || []).filter((c) => c.status === ClassStatus.JOINED),
    [classes],
  );
  const currentClass = useMemo(
    () => (classes || []).find((c) => String(c.id) === String(classId)),
    [classes, classId],
  );

  const handleCopyCode = async () => {
    if (!currentClass?.code) return;
    try {
      await navigator.clipboard.writeText(currentClass.code);
      setCopiedCode(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // clipboard denied silently
    }
  };

  const switcherItems = useMemo(() => {
    const classItems = joinedClasses.map((cls) => ({
      id: `class-${cls.id}`,
      label: cls.name,
      icon:
        String(cls.id) === String(classId) ? (
          <Icons.Check size={15} className="text-accent-strong" />
        ) : (
          <Icons.Users size={15} />
        ),
      onSelect: () => {
        if (String(cls.id) !== String(classId)) {
          navigate(`/class/${cls.id}/document`);
        }
      },
    }));

    return [
      ...classItems,
      {
        id: "all-classes",
        label: "Xem tất cả lớp học",
        icon: <Icons.ArrowLeft size={15} />,
        onSelect: () => navigate("/groups"),
      },
    ];
  }, [joinedClasses, classId, navigate]);

  const isPublic = currentClass?.privacy === ClassPrivacy.PUBLIC;

  return (
    <div className="space-y-5">
      {/* Unified Class Context Header + Workspace Tabs */}
      <div className="overflow-visible rounded-[10px] border border-hairline bg-surface shadow-elev-1">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <DropdownMenu
              align="left"
              menuClassName="w-64 max-h-80 overflow-y-auto custom-scrollbar"
              trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                <button
                  type="button"
                  onClick={onClick}
                  aria-expanded={expanded}
                  aria-haspopup={haspopup}
                  aria-label="Chuyển đổi lớp học"
                  className="-ml-2 inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors duration-fast hover:bg-surface-2"
                >
                  <span className="truncate text-lg font-semibold tracking-tight text-ink">
                    {currentClass?.name || `Lớp #${classId}`}
                  </span>
                  <Icons.ChevronUpDown size={16} className="shrink-0 text-ink-3" />
                </button>
              )}
              items={switcherItems}
            />

            {currentClass && (
              <Badge variant={isPublic ? "success" : "warning"}>
                {isPublic ? "Công khai" : "Riêng tư"}
              </Badge>
            )}
          </div>

          {currentClass?.code && (
            <button
              type="button"
              onClick={handleCopyCode}
              title="Sao chép mã lớp"
              aria-label={`Sao chép mã lớp ${currentClass.code}`}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface-2/60 px-2.5 text-xs font-medium text-ink transition-colors duration-fast hover:bg-surface-2"
            >
              <span className="text-ink-3">Mã lớp:</span>
              <span className="font-mono tabular-nums">{currentClass.code}</span>
              {copiedCode ? (
                <Icons.Check size={14} className="text-success-text" />
              ) : (
                <Icons.Clipboard size={14} className="text-ink-3" />
              )}
            </button>
          )}
        </div>

        <nav
          aria-label="Các phân khu lớp học"
          className="no-scrollbar flex items-center gap-0.5 overflow-x-auto border-t border-hairline px-2 sm:px-4"
        >
          {CLASS_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <NavLink
                key={mod.path}
                to={`/class/${classId}/${mod.path}`}
                className={({ isActive }) =>
                  cn(
                    "relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-sm transition-colors duration-fast",
                    isActive
                      ? "border-accent-strong font-medium text-ink"
                      : "border-transparent text-ink-2 hover:border-hairline-strong hover:text-ink",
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
                    <span>{mod.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Active Module Content */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
