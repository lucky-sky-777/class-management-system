import { FolderKanban } from "lucide-react";

export const GroupBanner = () => {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-xs)]">
      <div className="flex items-start gap-4 min-w-0">
        <div
          className="w-11 h-11 rounded-[var(--r-lg)] bg-[var(--primary-fill)] border border-[var(--primary-border)] text-[var(--primary-text)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <FolderKanban size={22} />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
            Không gian nhóm học tập
          </h1>
          <p className="text-sm text-[var(--ink-2)] mt-1 max-w-2xl leading-relaxed">
            Tạo nhóm kín hoặc tham gia lớp học để chia sẻ tài liệu, trao đổi và
            quản lý tiến độ học tập tập trung.
          </p>
        </div>
      </div>
    </div>
  );
};
