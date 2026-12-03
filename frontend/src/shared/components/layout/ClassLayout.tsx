import { NavLink, Outlet, useParams } from "react-router-dom";

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();

  const menuItems = [
    { path: "document", label: "Tài liệu" },
    { path: "members", label: "Thành viên" },
  ];

  return (
    <div className="flex flex-col min-h-full bg-[var(--bg-paper)] font-sans">
      {/* Sub-navigation bar */}
      <nav
        aria-label="Menu lớp học"
        className="flex items-stretch border-b border-[var(--rule)] px-4 sm:px-6 bg-[var(--bg-surface)] sticky top-0 z-[150] flex-nowrap overflow-x-auto no-scrollbar min-h-[48px]"
      >
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={`/class/${classId}/${item.path}`}
            className={({ isActive }) =>
              `px-4 sm:px-5 flex items-center justify-center text-sm font-semibold whitespace-nowrap shrink-0 relative transition-colors duration-150 ${
                isActive
                  ? "text-[var(--primary-text)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative z-10">{item.label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--primary)]"
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Content */}
      <div className="p-4 sm:p-6 flex-1">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
