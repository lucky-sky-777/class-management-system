import React from "react";
import { Icons } from "@/components/lg";

interface AuthShellProps {
  children: React.ReactNode;
  asideHeader?: React.ReactNode;
}

const CAPABILITIES = [
  {
    icon: Icons.Folder,
    title: "Tài liệu & Trợ lý AI",
    description: "Phân loại thư mục học tập, tìm kiếm ngữ nghĩa và hỏi đáp trực tiếp trên tài liệu lớp.",
  },
  {
    icon: Icons.Map,
    title: "Sơ đồ lớp & Điểm danh",
    description: "Theo dõi chỗ ngồi trực quan, điểm danh theo buổi và đồng bộ tự động với đơn nghỉ phép.",
  },
  {
    icon: Icons.Wallet,
    title: "Quỹ lớp, Hoạt động & Thi đua",
    description: "Minh bạch thu chi qua mã QR, quản lý đăng ký sự kiện và xếp hạng điểm theo tổ.",
  },
];

export const AuthShell: React.FC<AuthShellProps> = ({ children }) => {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-canvas lg:grid-cols-12">
      <aside
        aria-label="Giới thiệu Class Management"
        className="hidden flex-col justify-between border-r border-hairline bg-canvas-subtle p-10 lg:col-span-5 lg:flex xl:p-12"
      >
        <div className="flex items-center gap-2.5 text-ink">
          <span className="grid size-8 shrink-0 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={18} />
          </span>
          <span translate="no" className="text-ui-title-3">
            Class Management
          </span>
        </div>

        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-ui-large-title text-ink">
              Không gian vận hành lớp học tập trung và minh bạch.
            </h2>
            <p className="text-ui-body text-ink-2">
              Số hóa toàn bộ hoạt động thường nhật của lớp học từ tài liệu, điểm danh đến thi đua và quỹ lớp trong một giao diện thống nhất.
            </p>
          </div>

          <ul className="space-y-5 border-t border-hairline pt-6">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-ui-control border border-hairline-strong bg-surface text-ink-2">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-ui-headline text-ink">{item.title}</p>
                    <p className="mt-0.5 text-ui-callout text-ink-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="text-ui-caption text-ink-3">
          Class Management · J97CLUB
        </p>
      </aside>

      <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-7">
        <div className="mb-8 flex items-center gap-2.5 text-ink lg:hidden">
          <span className="grid size-8 shrink-0 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={18} />
          </span>
          <span translate="no" className="text-ui-title-3">
            Class Management
          </span>
        </div>

        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
};
