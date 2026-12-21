import { Avatar, Badge, Icons, Meter } from "@/components/lg";

/**
 * Product UI mockups for the landing page.
 * Strictly uses product scale (text-ui-*, rounded-ui-*, solid surfaces, Heroicons via Icons).
 * Never wraps devices in PhoneFrame/WindowFrame here; LandingPage places them inside DeviceStage/FloatingDevice.
 */

/* ==========================================================================
   1. HERO PHONE SCREEN (264 x 572 iPhone screen, content below 6.8% status bar)
   ========================================================================== */
export function HeroPhoneScreen() {
  return (
    <div
      data-density="product"
      className="flex h-full flex-col gap-3 bg-canvas-subtle px-4 pt-12 pb-4 text-ink"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={14} />
          </span>
          <span className="text-ui-title-3 text-ink">iClass</span>
        </div>
        <span className="grid size-7 place-items-center rounded-pill bg-surface text-ink-2 border border-hairline">
          <Icons.Bell size={14} />
        </span>
      </div>

      {/* Search bar */}
      <div className="flex h-9 items-center gap-2 rounded-ui-control border border-hairline bg-surface px-3 text-ink-3">
        <Icons.Search size={14} />
        <span className="truncate text-ui-callout">Tìm tài liệu, môn học…</span>
      </div>

      {/* Format filter pills */}
      <div className="flex items-center gap-1.5">
        <span className="rounded-pill bg-ink px-2.5 py-1 text-ui-caption text-canvas">
          Tất cả
        </span>
        <span className="rounded-pill border border-hairline bg-surface px-2.5 py-1 text-ui-caption text-ink-2">
          PDF
        </span>
        <span className="rounded-pill border border-hairline bg-surface px-2.5 py-1 text-ui-caption text-ink-2">
          Slide
        </span>
        <span className="rounded-pill border border-hairline bg-surface px-2.5 py-1 text-ui-caption text-ink-2">
          Word
        </span>
      </div>

      {/* Recommended documents */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-ui-subhead text-ink-2">Đề xuất hôm nay</span>
          <span className="text-ui-caption tabular-nums text-ink-3">4 tài liệu</span>
        </div>

        <div className="flex flex-col gap-2 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="danger" dot={false}>PDF</Badge>
            <span className="text-ui-caption tabular-nums text-ink-3">248 tải</span>
          </div>
          <p className="text-ui-headline text-ink">Cấu trúc dữ liệu &amp; Giải thuật</p>
          <p className="text-ui-caption text-ink-2">Chương 4 · Cây nhị phân tìm kiếm</p>
        </div>

        <div className="flex flex-col gap-2 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="warning" dot={false}>Slide</Badge>
            <span className="text-ui-caption tabular-nums text-ink-3">164 tải</span>
          </div>
          <p className="text-ui-headline text-ink">Mạng máy tính căn bản</p>
          <p className="text-ui-caption text-ink-2">Tầng giao vận TCP / UDP</p>
        </div>

        <div className="flex items-center gap-2.5 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-ui-control bg-surface-2 text-ink-2">
            <Icons.Document size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui-subhead text-ink">Tổng hợp Giải tích 2.docx</p>
            <p className="text-ui-caption text-ink-3">Công thức &amp; bài tập mẫu</p>
          </div>
        </div>
      </div>

      {/* Compact AI assistant prompt bar */}
      <div className="mt-auto rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
        <div className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-pill bg-accent-fill text-accent-ink">
            <Icons.Assistant size={13} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui-caption text-ink">Hỏi trợ lý AI về tài liệu</p>
            <p className="truncate text-ui-caption text-ink-3">Trích dẫn nguồn trực tiếp</p>
          </div>
          <Icons.ArrowRight size={14} className="shrink-0 text-accent-strong" />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. SEVEN CARD RAIL VISUALS (296px design width inside RailVisual)
   ========================================================================== */

export function RailSearchVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex h-8 items-center gap-2 rounded-ui-control border border-hairline bg-canvas-subtle px-2.5 text-ink">
        <Icons.Search size={14} className="shrink-0 text-ink-2" />
        <span className="truncate text-ui-callout">cây nhị phân cân bằng</span>
      </div>

      <div className="flex items-center gap-1.5">
        <Badge tone="neutral" dot={false}>Tất cả</Badge>
        <Badge tone="danger" dot={false}>PDF</Badge>
        <Badge tone="info" dot={false}>Word</Badge>
        <Badge tone="warning" dot={false}>Slide</Badge>
      </div>

      <div className="flex flex-col gap-1.5 rounded-ui-control border border-hairline bg-canvas p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-ui-headline text-ink">Giáo trình CTDL.pdf</span>
          <span className="shrink-0 text-ui-caption tabular-nums text-ink-3">Tr. 42</span>
        </div>
        <p className="text-ui-caption text-ink-2">
          “…cây AVL giữ độ lệch chiều cao giữa hai cây con không vượt quá 1…”
        </p>
      </div>

      <div className="flex flex-col gap-1.5 rounded-ui-control border border-hairline bg-canvas p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-ui-headline text-ink">Slide Chương 4.pptx</span>
          <span className="shrink-0 text-ui-caption tabular-nums text-ink-3">Tr. 18</span>
        </div>
        <p className="text-ui-caption text-ink-2">
          “…phép xoay trái và xoay phải khi chèn nút mới…”
        </p>
      </div>
    </div>
  );
}

export function RailAIVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-2">
        <div className="flex items-center gap-2">
          <Icons.Assistant size={16} className="text-accent-strong" />
          <span className="text-ui-headline text-ink">Trợ lý AI</span>
        </div>
        <Badge tone="info" dot={false}>Tài liệu</Badge>
      </div>

      <div className="ml-6 rounded-ui-control bg-accent-fill px-3 py-2 text-ui-caption text-accent-ink">
        Tóm tắt ý chính chương 3 môn Giải tích 2?
      </div>

      <div className="mr-3 flex flex-col gap-2 rounded-ui-control border border-hairline bg-canvas-subtle p-2.5">
        <p className="text-ui-caption text-ink">
          Chương 3 tập trung vào tích phân bội hai, cách đổi thứ tự lấy tích phân và tọa độ cực.
        </p>
        <div className="flex items-center gap-1.5 rounded-ui-control border border-hairline bg-surface px-2 py-1">
          <Icons.Document size={13} className="shrink-0 text-danger-text" />
          <span className="truncate text-ui-caption text-ink-2">Giải tích 2 · Ch3.pdf</span>
          <Icons.ArrowUpRight size={12} className="ml-auto shrink-0 text-ink-3" />
        </div>
      </div>
    </div>
  );
}

export function RailFolderVisual() {
  const folders = [
    { name: "Bài giảng", count: "18 tệp" },
    { name: "Đề giữa kỳ", count: "12 tệp" },
    { name: "Lab thực hành", count: "9 tệp" },
    { name: "Ôn tập cuối kỳ", count: "15 tệp" },
  ];
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-ui-headline text-ink">Kỹ thuật phần mềm</span>
        <span className="text-ui-caption tabular-nums text-ink-3">4 thư mục</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {folders.map((folder) => (
          <div
            key={folder.name}
            className="flex flex-col gap-1.5 rounded-ui-control border border-hairline bg-canvas-subtle p-2.5"
          >
            <Icons.Folder size={18} className="text-accent-strong" />
            <span className="truncate text-ui-subhead text-ink">{folder.name}</span>
            <span className="text-ui-caption tabular-nums text-ink-3">{folder.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RailGroupJoinVisual() {
  const members = [
    { name: "Minh Anh", role: "Quản trị", tone: "info" as const },
    { name: "Hoàng Nam", role: "Đã duyệt", tone: "success" as const },
    { name: "Thu Hà", role: "Chờ duyệt", tone: "warning" as const },
  ];
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex items-center justify-between rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-2">
        <div>
          <p className="text-ui-caption text-ink-2">Mã tham gia nhóm</p>
          <p className="font-mono text-ui-headline tabular-nums text-ink">KTPM-2026</p>
        </div>
        <span className="grid size-7 place-items-center rounded-ui-control bg-surface text-ink-2 border border-hairline">
          <Icons.Clipboard size={14} />
        </span>
      </div>

      <div className="flex flex-col divide-y divide-hairline">
        {members.map((m) => (
          <div key={m.name} className="flex items-center gap-2.5 py-2">
            <Avatar name={m.name} size={24} />
            <span className="min-w-0 flex-1 truncate text-ui-callout text-ink">{m.name}</span>
            <Badge tone={m.tone} dot={false}>{m.role}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RailViewerVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-3 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex items-center gap-2 border-b border-hairline pb-2.5">
        <Icons.Document size={16} className="shrink-0 text-danger-text" />
        <span className="min-w-0 flex-1 truncate text-ui-headline text-ink">
          Mạng máy tính.pdf
        </span>
        <Icons.HeartFilled size={15} className="shrink-0 text-danger-text" />
      </div>

      <div className="flex flex-col gap-2 rounded-ui-control border border-hairline bg-canvas-subtle p-3">
        <div className="h-2 w-2/3 rounded-pill bg-ink-4" />
        <div className="h-1.5 w-full rounded-pill bg-surface-3" />
        <div className="h-1.5 w-11/12 rounded-pill bg-surface-3" />
        <div className="h-1.5 w-4/5 rounded-pill bg-surface-3" />
        <div className="mt-1 grid grid-cols-2 gap-2">
          <div className="h-10 rounded-ui-control bg-surface border border-hairline" />
          <div className="h-10 rounded-ui-control bg-surface border border-hairline" />
        </div>
      </div>

      <div className="flex items-center justify-between text-ui-caption text-ink-2">
        <span className="tabular-nums">Trang 4 / 28</span>
        <div className="flex items-center gap-2">
          <Icons.Download size={14} />
          <Icons.ArrowsPointingOut size={14} />
        </div>
      </div>
    </div>
  );
}

export function RailCommunityVisual() {
  const people = [
    { name: "Quốc Bảo", detail: "CNTT · ĐH Bách khoa", mutual: "5 bạn chung" },
    { name: "Ngọc Linh", detail: "Khoa học dữ liệu", mutual: "3 bạn chung" },
  ];
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2 rounded-ui-card border border-hairline bg-surface p-3.5 shadow-elev-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-ui-headline text-ink">Gợi ý kết nối</span>
        <span className="text-ui-caption text-ink-3">Cùng ngành</span>
      </div>
      {people.map((person) => (
        <div
          key={person.name}
          className="flex items-center gap-2.5 rounded-ui-control border border-hairline bg-canvas-subtle p-2.5"
        >
          <Avatar name={person.name} size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui-subhead text-ink">{person.name}</p>
            <p className="truncate text-ui-caption text-ink-2">{person.detail}</p>
            <p className="text-ui-caption text-ink-3">{person.mutual}</p>
          </div>
          <span className="shrink-0 rounded-pill bg-ink px-2.5 py-1 text-ui-caption text-canvas">
            Theo dõi
          </span>
        </div>
      ))}
    </div>
  );
}

export function RailCommandVisual() {
  const items = [
    { label: "Học liệu mở", hint: "Trang chủ", active: true, Icon: Icons.Home },
    { label: "Nhóm học của tôi", hint: "3 nhóm", active: false, Icon: Icons.BookOpen },
    { label: "Trợ lý AI", hint: "Hỏi đáp", active: false, Icon: Icons.Assistant },
    { label: "Chuyển giao diện tối", hint: "Chế độ", active: false, Icon: Icons.Moon },
  ];
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-1.5 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-2"
    >
      <div className="flex h-8 items-center justify-between gap-2 border-b border-hairline px-1 pb-2">
        <span className="flex items-center gap-1.5 text-ui-callout text-ink-3">
          <Icons.Search size={14} />
          Tìm nhanh lệnh…
        </span>
        <span className="rounded-chip border border-hairline bg-canvas-subtle px-1.5 py-0.5 font-mono text-ui-caption text-ink-2">
          Ctrl K
        </span>
      </div>
      <div className="flex flex-col gap-0.5 pt-1">
        {items.map((item) => {
          const Icon = item.Icon;
          return (
            <div
              key={item.label}
              className={
                item.active
                  ? "flex items-center gap-2 rounded-ui-control bg-accent-fill px-2.5 py-1.5 text-accent-ink"
                  : "flex items-center gap-2 rounded-ui-control px-2.5 py-1.5 text-ink"
              }
            >
              <Icon size={14} />
              <span className="min-w-0 flex-1 truncate text-ui-callout">{item.label}</span>
              <span
                className={
                  item.active
                    ? "text-ui-caption text-accent-ink opacity-80"
                    : "text-ui-caption text-ink-3"
                }
              >
                {item.hint}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   3. SCROLL STORY PHONE SCREENS (inner content for PhoneFrame statusBar)
   ========================================================================== */

export function StorySearchScreen() {
  return (
    <div
      data-density="product"
      className="flex h-full flex-col gap-3 bg-canvas-subtle px-4 pt-12 pb-4 text-ink"
    >
      <p className="text-ui-title-3 text-ink">Tìm kiếm thông minh</p>

      <div className="flex h-9 items-center gap-2 rounded-ui-control border border-hairline bg-surface px-3">
        <Icons.Search size={14} className="shrink-0 text-accent-strong" />
        <span className="truncate text-ui-callout text-ink">định lý Bayes</span>
      </div>

      <div className="flex items-center gap-1.5">
        <Badge tone="danger" dot={false}>PDF</Badge>
        <Badge tone="warning" dot={false}>Slide</Badge>
        <span className="ml-auto text-ui-caption tabular-nums text-ink-3">6 kết quả</span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1.5 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-ui-headline text-ink">Xác suất thống kê.pdf</span>
            <Badge tone="danger" dot={false}>PDF</Badge>
          </div>
          <p className="text-ui-caption text-ink-2">
            “…công thức Bayes cập nhật xác suất hậu nghiệm dựa trên biến cố quan sát…”
          </p>
          <span className="text-ui-caption tabular-nums text-ink-3">Trang 14 · 312 lượt tải</span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-ui-headline text-ink">Bài tập XSTK Ch2.pptx</span>
            <Badge tone="warning" dot={false}>Slide</Badge>
          </div>
          <p className="text-ui-caption text-ink-2">
            “…ví dụ phân loại thư rác bằng xác suất có điều kiện…”
          </p>
          <span className="text-ui-caption tabular-nums text-ink-3">Slide 9 · 129 lượt tải</span>
        </div>
      </div>

      <div className="mt-auto rounded-ui-card border border-hairline bg-surface p-3">
        <div className="flex items-center justify-between text-ui-caption">
          <span className="text-ink-2">Độ khớp nội dung</span>
          <span className="tabular-nums text-ink">Cao</span>
        </div>
        <Meter value={88} label="Độ khớp nội dung" className="mt-2" />
      </div>
    </div>
  );
}

export function StoryAIScreen() {
  return (
    <div
      data-density="product"
      className="flex h-full flex-col gap-3 bg-canvas-subtle px-4 pt-12 pb-4 text-ink"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-ui-title-3 text-ink">Trợ lý AI</p>
          <p className="text-ui-caption text-ink-2">Ngữ cảnh: Từng tài liệu</p>
        </div>
        <Icons.Assistant size={18} className="text-accent-strong" />
      </div>

      <div className="ml-6 rounded-ui-control bg-accent-fill px-3 py-2 text-ui-caption text-accent-ink">
        Phân biệt TCP và UDP trong 3 ý ngắn?
      </div>

      <div className="mr-2 flex flex-col gap-2 rounded-ui-card border border-hairline bg-surface p-3 shadow-elev-1">
        <p className="text-ui-caption text-ink">
          1. TCP hướng kết nối, đảm bảo thứ tự và không mất gói tin.
        </p>
        <p className="text-ui-caption text-ink">
          2. UDP không thiết lập kết nối, độ trễ thấp hơn, phù hợp truyền trực tiếp.
        </p>
        <p className="text-ui-caption text-ink">
          3. TCP có tiêu đề lớn hơn và kiểm soát tắc nghẽn.
        </p>
        <div className="mt-1 flex items-center gap-1.5 rounded-ui-control bg-canvas-subtle px-2 py-1.5 border border-hairline">
          <Icons.Document size={13} className="shrink-0 text-danger-text" />
          <span className="truncate text-ui-caption text-ink-2">Nguồn: Mạng máy tính.pdf</span>
        </div>
      </div>

      <div className="mt-auto flex h-9 items-center justify-between rounded-pill border border-hairline bg-surface px-3">
        <span className="text-ui-caption text-ink-3">Đặt câu hỏi tiếp theo…</span>
        <Icons.Send size={14} className="text-accent-strong" />
      </div>
    </div>
  );
}

export function StoryGroupScreen() {
  return (
    <div
      data-density="product"
      className="flex h-full flex-col gap-3 bg-canvas-subtle px-4 pt-12 pb-4 text-ink"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-ui-title-3 text-ink">Nhóm CNPM K24</p>
          <p className="text-ui-caption tabular-nums text-ink-2">42 thành viên · 4 thư mục</p>
        </div>
        <Badge tone="success" dot={false}>Đã tham gia</Badge>
      </div>

      <div className="flex items-center justify-between rounded-ui-control border border-hairline bg-surface px-3 py-2">
        <span className="text-ui-caption text-ink-2">Mã mời nhóm</span>
        <span className="font-mono text-ui-subhead tabular-nums text-ink">CNPM-K24</span>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <div className="flex items-center gap-2.5 rounded-ui-card border border-hairline bg-surface p-2.5">
          <Icons.Folder size={18} className="shrink-0 text-accent-strong" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui-subhead text-ink">Bài giảng lý thuyết</p>
            <p className="text-ui-caption tabular-nums text-ink-3">14 tài liệu</p>
          </div>
          <Icons.ChevronRight size={14} className="text-ink-3" />
        </div>
        <div className="flex items-center gap-2.5 rounded-ui-card border border-hairline bg-surface p-2.5">
          <Icons.Folder size={18} className="shrink-0 text-accent-strong" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui-subhead text-ink">Đồ án nhóm</p>
            <p className="text-ui-caption tabular-nums text-ink-3">8 tài liệu</p>
          </div>
          <Icons.ChevronRight size={14} className="text-ink-3" />
        </div>
      </div>

      <div className="mt-auto rounded-ui-card border border-hairline bg-surface p-3">
        <p className="mb-2 text-ui-caption text-ink-2">Thành viên hoạt động</p>
        <div className="flex items-center gap-2">
          <Avatar name="Minh Anh" size={24} />
          <Avatar name="Quốc Bảo" size={24} />
          <Avatar name="Thu Hà" size={24} />
          <span className="ml-auto text-ui-caption tabular-nums text-ink-3">+39</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. DESKTOP WINDOW SCREENS (inner content for WindowFrame inside DeviceStage)
   ========================================================================== */

export function DesktopLibraryScreen() {
  const rows = [
    { name: "Giáo trình Cấu trúc dữ liệu", topic: "CNTT", format: "PDF", tone: "danger" as const, dl: "248" },
    { name: "Slide Mạng máy tính Chương 4", topic: "Hệ thống", format: "Slide", tone: "warning" as const, dl: "164" },
    { name: "Bài tập lớn Cơ sở dữ liệu", topic: "SQL", format: "Word", tone: "info" as const, dl: "92" },
    { name: "Bảng điểm rèn luyện mẫu", topic: "Tiện ích", format: "Excel", tone: "success" as const, dl: "54" },
  ];
  return (
    <div
      data-density="product"
      className="grid grid-cols-1 gap-0 bg-canvas-subtle text-ink sm:grid-cols-12"
    >
      {/* Mini sidebar */}
      <aside className="hidden flex-col gap-1 border-r border-hairline bg-surface p-3 sm:col-span-3 sm:flex">
        <div className="mb-2 flex items-center gap-2 px-1.5 py-1">
          <span className="grid size-6 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={13} />
          </span>
          <span className="text-ui-headline text-ink">iClass</span>
        </div>
        <div className="flex items-center gap-2 rounded-ui-control bg-surface-3 px-2 py-1.5 text-ui-callout text-ink">
          <Icons.Home size={14} className="text-accent-strong" />
          Học liệu
        </div>
        <div className="flex items-center gap-2 rounded-ui-control px-2 py-1.5 text-ui-callout text-ink-2">
          <Icons.BookOpen size={14} />
          Nhóm học
        </div>
        <div className="flex items-center gap-2 rounded-ui-control px-2 py-1.5 text-ui-callout text-ink-2">
          <Icons.Heart size={14} />
          Đã lưu
        </div>
        <div className="flex items-center gap-2 rounded-ui-control px-2 py-1.5 text-ui-callout text-ink-2">
          <Icons.Users size={14} />
          Cộng đồng
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col gap-3 p-4 sm:col-span-9">
        <div className="flex items-center gap-2">
          <div className="flex h-8 flex-1 items-center gap-2 rounded-ui-control border border-hairline bg-surface px-3 text-ui-callout text-ink-3">
            <Icons.Search size={14} />
            Tìm trong kho học liệu mở…
          </div>
          <span className="rounded-pill bg-accent-fill px-3 py-1.5 text-ui-caption text-accent-ink">
            Hỏi AI
          </span>
        </div>

        <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
          <div className="grid grid-cols-12 border-b border-hairline bg-surface-2 px-3 py-2 text-ui-caption text-ink-2">
            <span className="col-span-6">Tài liệu</span>
            <span className="col-span-2">Nhóm</span>
            <span className="col-span-2">Loại</span>
            <span className="col-span-2 text-right">Lượt tải</span>
          </div>
          <div className="divide-y divide-hairline">
            {rows.map((row) => (
              <div key={row.name} className="grid grid-cols-12 items-center px-3 py-2.5">
                <span className="col-span-6 truncate text-ui-callout text-ink">{row.name}</span>
                <span className="col-span-2 truncate text-ui-caption text-ink-2">{row.topic}</span>
                <span className="col-span-2">
                  <Badge tone={row.tone} dot={false}>{row.format}</Badge>
                </span>
                <span className="col-span-2 text-right text-ui-caption tabular-nums text-ink-2">
                  {row.dl}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DesktopAIScreen() {
  return (
    <div
      data-density="product"
      className="grid grid-cols-1 gap-3 bg-canvas-subtle p-4 text-ink sm:grid-cols-12"
    >
      {/* Left document preview */}
      <div className="flex flex-col gap-3 rounded-ui-card border border-hairline bg-surface p-3.5 sm:col-span-7">
        <div className="flex items-center justify-between border-b border-hairline pb-2">
          <span className="truncate text-ui-headline text-ink">
            Cơ sở dữ liệu · Chuẩn hóa 3NF.pdf
          </span>
          <Badge tone="danger" dot={false}>PDF</Badge>
        </div>
        <div className="flex flex-col gap-2 py-2">
          <div className="h-2.5 w-3/5 rounded-pill bg-ink-4" />
          <div className="h-2 w-full rounded-pill bg-surface-3" />
          <div className="h-2 w-11/12 rounded-pill bg-surface-3" />
          <div className="h-2 w-4/5 rounded-pill bg-surface-3" />
          <div className="mt-2 rounded-ui-control border border-hairline bg-canvas-subtle p-3">
            <p className="text-ui-caption text-ink-2">
              Một lược đồ quan hệ ở dạng chuẩn 3NF khi đã đạt 2NF và không tồn tại phụ thuộc bắc cầu từ khóa chính sang thuộc tính không khóa.
            </p>
          </div>
          <div className="h-2 w-full rounded-pill bg-surface-3" />
          <div className="h-2 w-2/3 rounded-pill bg-surface-3" />
        </div>
      </div>

      {/* Right AI panel */}
      <div className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-3.5 sm:col-span-5">
        <div className="flex items-center justify-between">
          <span className="text-ui-headline text-ink">Trợ lý AI</span>
          <Badge tone="info" dot={false}>Tài liệu</Badge>
        </div>
        <div className="flex items-center gap-1 rounded-pill bg-surface-2 p-1 text-ui-caption">
          <span className="flex-1 rounded-pill py-1 text-center text-ink-2">Hệ thống</span>
          <span className="flex-1 rounded-pill py-1 text-center text-ink-2">Nhóm</span>
          <span className="flex-1 rounded-pill bg-surface py-1 text-center text-ink shadow-elev-1">
            Tệp
          </span>
        </div>
        <div className="rounded-ui-control bg-accent-fill px-2.5 py-2 text-ui-caption text-accent-ink">
          Khi nào một bảng đạt 3NF?
        </div>
        <div className="rounded-ui-control border border-hairline bg-canvas-subtle p-2.5 text-ui-caption text-ink">
          Cần thỏa mãn 2NF và loại bỏ mọi phụ thuộc bắc cầu giữa các thuộc tính không khóa.
        </div>
        <div className="mt-auto flex items-center gap-1.5 rounded-ui-control border border-hairline bg-canvas px-2 py-1.5">
          <Icons.Document size={13} className="text-danger-text" />
          <span className="truncate text-ui-caption text-ink-2">Trích từ trang 12</span>
        </div>
      </div>
    </div>
  );
}

export function DesktopGroupScreen() {
  const members = [
    { name: "Minh Anh", role: "Chủ nhóm", tone: "info" as const },
    { name: "Hoàng Nam", role: "Quản trị", tone: "neutral" as const },
    { name: "Thu Hà", role: "Thành viên", tone: "success" as const },
  ];
  return (
    <div
      data-density="product"
      className="flex flex-col gap-3 bg-canvas-subtle p-4 text-ink"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-ui-card border border-hairline bg-surface px-4 py-3">
        <div>
          <p className="text-ui-headline text-ink">Nhóm Kỹ thuật phần mềm K24</p>
          <p className="text-ui-caption tabular-nums text-ink-2">Mã mời: KTPM-2026 · 42 thành viên</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-pill border border-hairline bg-canvas-subtle px-3 py-1 text-ui-caption text-ink-2">
            Tài liệu
          </span>
          <span className="rounded-pill bg-ink px-3 py-1 text-ui-caption text-canvas">
            Thành viên
          </span>
        </div>
      </div>

      <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
        {members.map((m) => (
          <div key={m.name} className="flex items-center gap-3 px-4 py-3">
            <Avatar name={m.name} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-ui-callout text-ink">{m.name}</p>
              <p className="truncate text-ui-caption text-ink-3">Khoa Công nghệ thông tin</p>
            </div>
            <Badge tone={m.tone} dot={false}>{m.role}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   5. STACK CARD VISUALS (solid product panels inside StackCards)
   ========================================================================== */

export function StackLibraryVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-3 rounded-ui-card border border-hairline bg-canvas-subtle p-4 shadow-elev-1"
    >
      <div className="flex h-9 items-center gap-2 rounded-ui-control border border-hairline bg-surface px-3">
        <Icons.Search size={14} className="text-accent-strong" />
        <span className="text-ui-callout text-ink">tìm đoạn văn trong PDF, Slide, Word</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 rounded-ui-control border border-hairline bg-surface p-3">
          <Badge tone="danger" dot={false}>PDF</Badge>
          <p className="text-ui-subhead text-ink">Lập trình hướng đối tượng</p>
          <p className="text-ui-caption tabular-nums text-ink-3">34 trang · Đã lưu</p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-ui-control border border-hairline bg-surface p-3">
          <Badge tone="success" dot={false}>Excel</Badge>
          <p className="text-ui-subhead text-ink">Mẫu phân tích số liệu</p>
          <p className="text-ui-caption tabular-nums text-ink-3">12 bảng · Đã chia sẻ</p>
        </div>
      </div>
    </div>
  );
}

export function StackAIVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-4 shadow-elev-2"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-2">
        <span className="text-ui-headline text-ink">Ba ngữ cảnh hỏi đáp</span>
        <Icons.Assistant size={16} className="text-accent-strong" />
      </div>
      <div className="flex flex-col gap-2">
        {[
          { label: "Toàn hệ thống", desc: "Tra cứu chéo kho học liệu mở" },
          { label: "Trong nhóm học", desc: "Chỉ dựa trên thư mục nhóm" },
          { label: "Từng tài liệu", desc: "Đọc sâu tệp đang mở xem" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3 rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-2"
          >
            <div>
              <p className="text-ui-subhead text-ink">{item.label}</p>
              <p className="text-ui-caption text-ink-2">{item.desc}</p>
            </div>
            <Icons.Check size={15} className="shrink-0 text-accent-strong" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StackCommunityVisual() {
  return (
    <div
      data-density="product"
      data-theme="light"
      className="flex flex-col gap-2.5 rounded-ui-card border border-hairline bg-surface p-4 shadow-elev-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-ui-headline text-ink">Kết nối cùng chuyên ngành</span>
        <Badge tone="neutral" dot={false}>Gợi ý</Badge>
      </div>
      <div className="flex flex-col gap-2">
        {[
          { name: "Thảo Vy", info: "Kỹ thuật phần mềm · 4 bạn chung" },
          { name: "Đức Huy", info: "An toàn thông tin · 2 bạn chung" },
        ].map((u) => (
          <div
            key={u.name}
            className="flex items-center gap-3 rounded-ui-control border border-hairline bg-canvas-subtle p-2.5"
          >
            <Avatar name={u.name} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-ui-subhead text-ink">{u.name}</p>
              <p className="truncate text-ui-caption text-ink-2">{u.info}</p>
            </div>
            <span className="shrink-0 rounded-pill bg-ink px-2.5 py-1 text-ui-caption text-canvas">
              Theo dõi
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
