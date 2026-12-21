import { useState, useRef, useEffect } from "react";
import { NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import {
  FileText,
  Users,
  ChevronDown,
  LayoutGrid,
  Wallet,
  Trophy,
  CalendarOff,
  Activity,
} from "lucide-react";

const PRIMARY_TABS = [
  { path: "document", label: "Tài liệu", icon: FileText },
  { path: "members", label: "Thành viên", icon: Users },
];

const UTILITY_TABS = [
  { path: "diagram", label: "Sơ đồ lớp", icon: LayoutGrid },
  { path: "fund", label: "Quỹ lớp", icon: Wallet },
  { path: "emulation", label: "Thi đua", icon: Trophy },
  { path: "absent", label: "Nghỉ phép", icon: CalendarOff },
  { path: "activity", label: "Hoạt động", icon: Activity },
];

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [moreOpen]);

  const activeUtility = UTILITY_TABS.find((t) =>
    location.pathname.endsWith(`/${t.path}`),
  );

  return (
    <div className="flex flex-col min-h-full bg-[var(--bg-paper)]">
      {/* Clean Contextual Sub-Nav */}
      <div className="sticky top-0 z-20 ui-glass-bar border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
          <nav
            aria-label="Điều hướng lớp học"
            className="flex items-center gap-1 h-full overflow-x-auto no-scrollbar"
          >
            {PRIMARY_TABS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={`/class/${classId}/${item.path}`}
                  className={({ isActive }) =>
                    [
                      "relative h-full px-3.5 flex items-center gap-2 text-[13.5px] whitespace-nowrap shrink-0 transition-colors",
                      isActive
                        ? "text-[var(--ink-1)] font-semibold"
                        : "text-[var(--ink-2)] hover:text-[var(--ink-1)] font-medium",
                    ].join(" ")
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={15} strokeWidth={isActive ? 2 : 1.65} aria-hidden="true" />
                      <span>{item.label}</span>
                      {isActive ? (
                        <span
                          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[var(--ink-1)]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}

            {/* Utility Tools Menu — preserves 100% of secondary/legacy features cleanly */}
            <div className="relative h-full flex items-center ml-1" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                className={[
                  "relative h-8 px-3 rounded-full flex items-center gap-1.5 text-[13px] whitespace-nowrap shrink-0 transition-colors",
                  activeUtility
                    ? "bg-[var(--bg-surface-2)] text-[var(--ink-1)] font-semibold"
                    : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] font-medium",
                ].join(" ")}
              >
                <span>{activeUtility ? activeUtility.label : "Tiện ích lớp"}</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${
                    moreOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {moreOpen ? (
                <div
                  role="menu"
                  className="absolute left-0 top-[calc(100%+4px)] w-48 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[14px] shadow-[var(--shadow-lg)] p-1.5 z-50 animate-ui-popover origin-top-left"
                >
                  {UTILITY_TABS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={`/class/${classId}/${item.path}`}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          [
                            "flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors",
                            isActive
                              ? "bg-[var(--bg-surface-2)] text-[var(--ink-1)] font-semibold"
                              : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                          ].join(" ")
                        }
                      >
                        <Icon size={15} strokeWidth={1.65} aria-hidden="true" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </nav>
        </div>
      </div>

      {/* Page Body */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </div>
    </div>
  );
};
