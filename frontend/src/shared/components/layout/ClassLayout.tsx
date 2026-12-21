import { NavLink, Outlet, useParams } from "react-router-dom";

const CLASS_TABS = [
  { path: "document", label: "Tài liệu" },
  { path: "members", label: "Thành viên" },
];

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();

  return (
    <div className="flex flex-col min-h-full">
      <div className="sticky top-[var(--topbar-h)] z-sticky bg-[var(--bg-paper)]/90 backdrop-blur-md border-b border-[var(--rule)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {CLASS_TABS.map((item) => (
            <NavLink
              key={item.path}
              to={`/class/${classId}/${item.path}`}
              className={({ isActive }) =>
                `relative py-3 text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-[var(--ink-1)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive ? (
                    <span
                      className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </div>
    </div>
  );
};
