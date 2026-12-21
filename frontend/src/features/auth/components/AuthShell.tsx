import React from "react";
import * as Icons from "@/components/lg/icons";

interface AuthShellProps {
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: Icons.BookOpen,
    title: "Kho học liệu mở & Trợ lý AI",
    description:
      "Tìm kiếm giáo trình, đề thi và hỏi đáp trực tiếp trên nội dung tài liệu.",
  },
  {
    icon: Icons.Users,
    title: "Không gian lớp học tập trung",
    description:
      "Tài liệu, thành viên, hoạt động, nghỉ phép, quỹ lớp, thi đua và sơ đồ lớp tại một nơi.",
  },
  {
    icon: Icons.UserPlus,
    title: "Kết nối cộng đồng sinh viên",
    description:
      "Tìm bạn học cùng ngành, chia sẻ tài liệu và tham gia các nhóm học phù hợp.",
  },
];

export const AuthShell: React.FC<AuthShellProps> = ({ children }) => {
  return (
    <div className="flex min-h-dvh bg-canvas">
      {/* Left Architectural Brand Column (Desktop) */}
      <aside className="hidden w-[42%] max-w-xl flex-col justify-between border-r border-hairline bg-surface p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={20} />
          </span>
          <span translate="no" className="text-base font-semibold tracking-tight text-ink">
            Class Management
          </span>
        </div>

        <div className="space-y-8">
          <div className="space-y-2.5">
            <h2 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
              Không gian học tập và quản lý lớp học rõ ràng, gọn gàng.
            </h2>
            <p className="text-sm leading-relaxed text-ink-2">
              Mọi công cụ cần thiết cho sinh viên và ban cán sự lớp được tổ chức
              thống nhất trong một ứng dụng duy nhất.
            </p>
          </div>

          <ul className="space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-hairline bg-surface-2 text-ink-2">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="text-xs text-ink-3">
          © {new Date().getFullYear()} Class Management
        </p>
      </aside>

      {/* Right Form Column */}
      <div className="flex flex-1 flex-col items-center justify-center p-4 sm:p-8">
        <div className="mb-6 flex items-center gap-2 lg:hidden">
          <span className="grid size-8 place-items-center rounded-lg bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={18} />
          </span>
          <span translate="no" className="text-sm font-semibold tracking-tight text-ink">
            Class Management
          </span>
        </div>

        {children}
      </div>
    </div>
  );
};
