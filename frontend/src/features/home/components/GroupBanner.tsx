import { Icons, UICard } from "@/components/lg";

export const GroupBanner = () => {
  return (
    <UICard className="flex items-center justify-between gap-6">
      <div className="max-w-measure">
        <h2 className="text-ui-title-1 text-ink">Không gian học tập riêng của bạn</h2>
        <p className="mt-1 text-ui-body text-ink-2">
          Tạo nhóm kín để cùng làm đồ án, chia sẻ tài liệu nội bộ và quản lý tiến độ học tập
          một cách bảo mật và hiệu quả.
        </p>
      </div>
      <div className="hidden size-16 shrink-0 place-items-center rounded-ui-card bg-surface-2 text-ink-2 md:grid">
        <Icons.Document size={28} />
      </div>
    </UICard>
  );
};
