import { NavLink, Outlet, useParams } from "react-router-dom";
import { FileText, Users } from "lucide-react";

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();

  const menuItems = [
    { path: "document", label: "Tài liệu", icon: FileText },
    { path: "members", label: "Thành viên", icon: Users },
  ];

  return (
    <div className="flex flex-col min-h-full bg-[var(--bg-paper)]">
      {/* Sub-navigation bar */}
      <nav
        aria-label="Điều hướng lớp học"
        className="flex items-stretch gap-1 border-b border-[var(--rule)] px-4 sm:px-6 bg-[var(--bg-surface)] sticky top-0 z-[100] overflow-x-auto no-scrollbar shrink-0 h-12"
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={`/class/${classId}/${item.path}`}
              className={({ isActive }) =>
                [
                  "relative inline-flex items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap shrink-0",
                  "transition-[color,background-color] duration-140 ease-[var(--ease-out)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset",
                  isActive
                    ? "text-[var(--primary)]"
                    : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]/60",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-[var(--primary)] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Route content */}
      <div className="flex-1 min-h-0 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
