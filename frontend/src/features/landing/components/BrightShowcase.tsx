import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDownTrayIcon,
  ArrowUpRightIcon,
  ArrowsPointingOutIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  DocumentTextIcon,
  FolderIcon,
  FolderOpenIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { BR_EASE_OUT, BR_SPRING_PILL, BR_SPRING_POP } from "../utils/motion";

type DocFormat = "PDF" | "Slide" | "Word" | "Excel";

function formatChipStyle(format: DocFormat) {
  switch (format) {
    case "PDF":
      return { backgroundColor: "var(--br-pdf-bg)", color: "var(--br-pdf-text)" };
    case "Slide":
      return { backgroundColor: "var(--br-slide-bg)", color: "var(--br-slide-text)" };
    case "Word":
      return { backgroundColor: "var(--br-word-bg)", color: "var(--br-word-text)" };
    case "Excel":
      return { backgroundColor: "var(--br-excel-bg)", color: "var(--br-excel-text)" };
  }
}

/* ==========================================================================
   1. HERO SEARCH SANDBOX — Live editable query + quick suggestions + AI note
   ========================================================================== */

interface SandboxItem {
  id: string;
  queryTag: string;
  keywords: string[];
  docs: {
    title: string;
    format: DocFormat;
    pageRef: string;
    downloads: string;
    excerptBefore: string;
    excerptHit: string;
    excerptAfter: string;
  }[];
  aiQuestion: string;
  aiAnswer: string;
  aiSource: string;
}

const SANDBOX_PRESETS: SandboxItem[] = [
  {
    id: "avl",
    queryTag: "cây AVL",
    keywords: ["avl", "cây", "nhị phân", "cân bằng", "ctdl", "giải thuật"],
    docs: [
      {
        title: "Giáo trình CTDL & Giải thuật.pdf",
        format: "PDF",
        pageRef: "Trang 42",
        downloads: "248 lượt tải",
        excerptBefore: "Để bảo đảm tìm kiếm O(log n), ",
        excerptHit: "cây AVL giữ độ lệch chiều cao giữa hai cây con không vượt quá 1",
        excerptAfter: " qua các phép xoay đơn và xoay kép.",
      },
      {
        title: "Slide Cấu trúc dữ liệu Ch4.pptx",
        format: "Slide",
        pageRef: "Slide 18",
        downloads: "164 lượt tải",
        excerptBefore: "Phép xoay phải được áp dụng ngay khi ",
        excerptHit: "cây con trái cao hơn cây con phải quá 1 đơn vị",
        excerptAfter: " sau thao tác chèn nút mới.",
      },
    ],
    aiQuestion: "Khi nào cần thực hiện phép xoay kép LR?",
    aiAnswer:
      "Khi nút gốc lệch trái (hệ số +2) nhưng cây con trái lại lệch phải (-1). Xoay trái cây con trái trước rồi xoay phải nút gốc.",
    aiSource: "Giáo trình CTDL & Giải thuật.pdf · Tr. 42",
  },
  {
    id: "3nf",
    queryTag: "chuẩn hóa 3NF",
    keywords: ["3nf", "2nf", "csdl", "cơ sở dữ liệu", "chuẩn hóa", "sql", "bắc cầu"],
    docs: [
      {
        title: "Tổng hợp chuẩn hóa CSDL.docx",
        format: "Word",
        pageRef: "Trang 12",
        downloads: "192 lượt tải",
        excerptBefore: "Lược đồ đạt 3NF khi đã đạt 2NF và ",
        excerptHit: "không tồn tại phụ thuộc bắc cầu vào khóa chính",
        excerptAfter: ", hạn chế dư thừa dữ liệu khi cập nhật.",
      },
      {
        title: "Bài tập lớn Cơ sở dữ liệu.pdf",
        format: "PDF",
        pageRef: "Trang 7",
        downloads: "136 lượt tải",
        excerptBefore: "Tách nhóm thuộc tính phụ thuộc bắc cầu thành ",
        excerptHit: "bảng tham chiếu riêng có khóa ngoại liên kết",
        excerptAfter: " để giữ toàn vẹn dữ liệu.",
      },
    ],
    aiQuestion: "Mẹo kiểm tra nhanh dạng chuẩn 3NF?",
    aiAnswer:
      "Với mọi phụ thuộc hàm X → A không tầm thường, kiểm tra X có là siêu khóa hoặc A có nằm trong khóa ứng viên hay không.",
    aiSource: "Tổng hợp chuẩn hóa CSDL.docx · Tr. 12",
  },
  {
    id: "tcp",
    queryTag: "TCP và UDP",
    keywords: ["tcp", "udp", "mạng", "giao vận", "gói tin", "bắt tay"],
    docs: [
      {
        title: "Bài giảng Mạng máy tính.pptx",
        format: "Slide",
        pageRef: "Slide 18",
        downloads: "164 lượt tải",
        excerptBefore: "Giao thức hướng kết nối ",
        excerptHit: "TCP thực hiện bắt tay ba bước (SYN, SYN-ACK, ACK)",
        excerptAfter: " trước khi truyền dữ liệu tin cậy.",
      },
      {
        title: "Ôn tập Mạng máy tính căn bản.pdf",
        format: "PDF",
        pageRef: "Trang 21",
        downloads: "215 lượt tải",
        excerptBefore: "Trong truyền phát thời gian thực, ",
        excerptHit: "UDP được ưu tiên nhờ tiêu đề gọn và độ trễ thấp",
        excerptAfter: " dù không đảm bảo truyền lại gói mất.",
      },
    ],
    aiQuestion: "Tóm tắt khác biệt cốt lõi TCP và UDP?",
    aiAnswer:
      "TCP đảm bảo đúng thứ tự, không mất gói và có kiểm soát tắc nghẽn. UDP truyền nhanh, không thiết lập kết nối, hợp với video hoặc thoại.",
    aiSource: "Bài giảng Mạng máy tính.pptx · Slide 18",
  },
  {
    id: "bayes",
    queryTag: "định lý Bayes",
    keywords: ["bayes", "xác suất", "thống kê", "xstk", "điều kiện", "biến cố"],
    docs: [
      {
        title: "Giáo trình Xác suất thống kê.pdf",
        format: "PDF",
        pageRef: "Trang 14",
        downloads: "312 lượt tải",
        excerptBefore: "Công thức Bayes cho phép ",
        excerptHit: "cập nhật xác suất hậu nghiệm từ biến cố đã quan sát",
        excerptAfter: " dựa trên xác suất tiên nghiệm ban đầu.",
      },
      {
        title: "Bảng tính mẫu XSTK thực hành.xlsx",
        format: "Excel",
        pageRef: "Sheet 2",
        downloads: "86 lượt tải",
        excerptBefore: "Trang tính dựng sẵn ",
        excerptHit: "công thức tính P(A|B) tự động khi thay đổi xác suất biên",
        excerptAfter: " cho bài tập phân loại.",
      },
    ],
    aiQuestion: "Ứng dụng phổ biến của định lý Bayes?",
    aiAnswer:
      "Thường dùng để lọc thư rác, chẩn đoán y khoa theo độ nhạy/độ đặc hiệu và cập nhật giả thuyết khi có thêm dữ liệu quan sát.",
    aiSource: "Giáo trình Xác suất thống kê.pdf · Tr. 14",
  },
];

export function HeroSearchSandbox() {
  const [query, setQuery] = useState("cây AVL");
  const prefersReduced = useReducedMotion();

  const activePreset = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SANDBOX_PRESETS[0];
    const matched = SANDBOX_PRESETS.find(
      (p) =>
        p.queryTag.toLowerCase().includes(q) ||
        p.keywords.some((kw) => q.includes(kw) || kw.includes(q)),
    );
    return matched ?? SANDBOX_PRESETS[0];
  }, [query]);

  return (
    <div className="br-stage overflow-hidden rounded-[20px]">
      {/* Search bar top deck */}
      <div
        className="flex flex-col gap-3 px-4 py-4 sm:px-6 sm:py-5"
        style={{ borderBottom: "1px solid var(--br-line)", backgroundColor: "var(--br-subtle)" }}
      >
        <div
          className="flex items-center gap-3 rounded-[14px] px-4 py-3"
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid var(--br-line-strong)",
            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          }}
        >
          <MagnifyingGlassIcon className="size-5 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Thử tìm: cây AVL, chuẩn hóa 3NF, TCP và UDP, định lý Bayes…"
            aria-label="Tìm kiếm thử trong kho học liệu iClass"
            className="w-full bg-transparent text-[15px] outline-none placeholder:opacity-60"
            style={{ color: "var(--br-ink)" }}
          />
          <span
            className="br-mono hidden shrink-0 rounded-full px-3 py-1 text-[11px] font-medium sm:inline-flex"
            style={{ backgroundColor: "var(--br-cobalt-soft)", color: "var(--br-cobalt)" }}
          >
            Thử trực tiếp
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px]" style={{ color: "var(--br-ink-3)" }}>
            Gợi ý nhanh:
          </span>
          {SANDBOX_PRESETS.map((preset) => {
            const active = activePreset.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setQuery(preset.queryTag)}
                className="br-focus relative rounded-full px-3 py-1 text-[12px] font-medium transition-colors"
                style={{
                  color: active ? "#ffffff" : "var(--br-ink-2)",
                  border: active ? "1px solid transparent" : "1px solid var(--br-line)",
                  backgroundColor: active ? "transparent" : "#ffffff",
                }}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "bright-sandbox-query-pill"}
                    transition={BR_SPRING_PILL}
                    className="absolute inset-0 rounded-full"
                    style={{
                      backgroundColor: "var(--br-cobalt)",
                      boxShadow: "0 2px 8px -2px rgba(37, 99, 235, 0.45)",
                    }}
                  />
                )}
                <span className="relative z-10">{preset.queryTag}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results & inline AI card */}
      <div className="p-4 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePreset.id}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: BR_EASE_OUT }}
            className="grid grid-cols-1 gap-4 lg:grid-cols-12"
          >
            {/* Matched docs */}
            <div className="flex flex-col gap-3 lg:col-span-7">
              {activePreset.docs.map((doc) => (
                <div
                  key={doc.title}
                  className="br-card-lift flex flex-col gap-2 rounded-[14px] p-4"
                  style={{ backgroundColor: "#ffffff", border: "1px solid var(--br-line)" }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="br-mono shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={formatChipStyle(doc.format)}
                      >
                        {doc.format}
                      </span>
                      <p className="truncate text-[14px] font-semibold" style={{ color: "var(--br-ink)" }}>
                        {doc.title}
                      </p>
                    </div>
                    <span className="br-mono text-[11px] tabular-nums" style={{ color: "var(--br-ink-3)" }}>
                      {doc.pageRef} · {doc.downloads}
                    </span>
                  </div>
                  <p className="text-[13.5px] leading-[1.6]" style={{ color: "var(--br-ink-2)" }}>
                    “{doc.excerptBefore}
                    <mark
                      className="rounded-[4px] px-1 py-0.5 font-medium"
                      style={{ backgroundColor: "var(--br-cobalt-soft)", color: "var(--br-cobalt-hover)" }}
                    >
                      {doc.excerptHit}
                    </mark>
                    {doc.excerptAfter}”
                  </p>
                </div>
              ))}
            </div>

            {/* Inline grounded AI summary */}
            <div
              className="flex flex-col justify-between gap-4 rounded-[14px] p-5 lg:col-span-5"
              style={{
                background: "linear-gradient(160deg, var(--br-cobalt-soft) 0%, #ffffff 55%, var(--br-sky-soft) 100%)",
                border: "1px solid var(--br-cobalt-border)",
              }}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
                    style={{ color: "var(--br-cobalt)" }}
                  >
                    <ChatBubbleLeftRightIcon className="size-4" aria-hidden />
                    Trợ lý AI giải thích nhanh
                  </span>
                  <span
                    className="br-mono rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{ backgroundColor: "#ffffff", color: "var(--br-cobalt)", border: "1px solid var(--br-cobalt-border)" }}
                  >
                    Có nguồn
                  </span>
                </div>
                <p className="text-[14px] font-semibold leading-[1.45]" style={{ color: "var(--br-ink)" }}>
                  {activePreset.aiQuestion}
                </p>
                <p className="text-[13.5px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
                  {activePreset.aiAnswer}
                </p>
              </div>

              <div
                className="flex items-center gap-2 rounded-[10px] px-3 py-2"
                style={{ backgroundColor: "#ffffff", border: "1px solid var(--br-line)" }}
              >
                <DocumentTextIcon className="size-4 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
                <span className="br-mono min-w-0 flex-1 truncate text-[11px]" style={{ color: "var(--br-ink-2)" }}>
                  {activePreset.aiSource}
                </span>
                <ArrowUpRightIcon className="size-3.5 shrink-0" style={{ color: "var(--br-ink-3)" }} aria-hidden />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. INTERACTIVE 4-TAB PRODUCT CANVAS
   ========================================================================== */

type ShowcaseTabId = "library" | "groups" | "folders" | "community";

const SHOWCASE_TABS: { id: ShowcaseTabId; label: string }[] = [
  { id: "library", label: "Kho học liệu mở" },
  { id: "groups", label: "Nhóm học & Mã mời" },
  { id: "folders", label: "Thư mục & Xem trước" },
  { id: "community", label: "Cộng đồng & Đã lưu" },
];

export function BrightTabbedShowcase() {
  const [[activeTab, direction], setTabState] = useState<[ShowcaseTabId, number]>(["library", 1]);
  const prefersReduced = useReducedMotion();

  const handleSelectTab = (nextId: ShowcaseTabId) => {
    if (nextId === activeTab) return;
    const prevIdx = SHOWCASE_TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = SHOWCASE_TABS.findIndex((t) => t.id === nextId);
    setTabState([nextId, nextIdx > prevIdx ? 1 : -1]);
  };

  const tabVariants = {
    enter: (dir: number) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * 24 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * -20 },
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Animated pill switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Khám phá không gian iClass"
          className="inline-flex flex-wrap justify-center gap-1 rounded-[14px] p-1.5"
          style={{ backgroundColor: "var(--br-well)", border: "1px solid var(--br-line)" }}
        >
          {SHOWCASE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.id)}
                className="br-focus relative rounded-[10px] px-4 py-2 text-[13.5px] font-medium transition-colors"
                style={{ color: active ? "var(--br-ink)" : "var(--br-ink-2)" }}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "bright-showcase-pill"}
                    transition={BR_SPRING_PILL}
                    className="absolute inset-0 rounded-[10px]"
                    style={{
                      backgroundColor: "#ffffff",
                      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
                    }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas panel */}
      <div className="br-stage overflow-hidden rounded-[20px] p-5 sm:p-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activeTab}
            custom={direction}
            variants={tabVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              prefersReduced
                ? { duration: 0.16 }
                : { duration: 0.24, ease: BR_EASE_OUT }
            }
          >
            {activeTab === "library" && <TabLibraryPanel />}
            {activeTab === "groups" && <TabGroupsPanel />}
            {activeTab === "folders" && <TabFoldersPanel />}
            {activeTab === "community" && <TabCommunityPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function TabLibraryPanel() {
  const rows: { title: string; group: string; format: DocFormat; downloads: string }[] = [
    { title: "Giáo trình Cấu trúc dữ liệu & Giải thuật", group: "CNTT", format: "PDF", downloads: "248" },
    { title: "Slide Mạng máy tính Chương 4", group: "Hệ thống", format: "Slide", downloads: "164" },
    { title: "Bài tập lớn Cơ sở dữ liệu (Chuẩn 3NF)", group: "SQL", format: "Word", downloads: "192" },
    { title: "Bảng tính mẫu Xác suất thống kê", group: "Toán ứng dụng", format: "Excel", downloads: "86" },
  ];
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col gap-3 lg:col-span-4">
        <span className="br-mono text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--br-cobalt)" }}>
          Học liệu mở
        </span>
        <h3 className="br-display text-[24px] font-bold leading-[1.2] tracking-[-0.02em]" style={{ color: "var(--br-ink)" }}>
          Duyệt dạng bảng hoặc thẻ đều sáng rõ.
        </h3>
        <p className="text-[14.5px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
          Theo dõi nhanh định dạng tệp, môn học, số lượt tải và mở ngay trình xem trước hoặc hỏi đáp cùng trợ lý AI.
        </p>
      </div>

      <div
        className="overflow-hidden rounded-[14px] lg:col-span-8"
        style={{ border: "1px solid var(--br-line)", backgroundColor: "#ffffff" }}
      >
        <div
          className="grid grid-cols-12 px-4 py-3 text-[12px] font-medium"
          style={{ backgroundColor: "var(--br-subtle)", borderBottom: "1px solid var(--br-line)", color: "var(--br-ink-3)" }}
        >
          <span className="col-span-6">Tài liệu</span>
          <span className="col-span-2 hidden sm:block">Chủ đề</span>
          <span className="col-span-3 sm:col-span-2">Loại</span>
          <span className="col-span-3 text-right sm:col-span-2">Lượt tải</span>
        </div>
        <div className="divide-y" style={{ borderColor: "var(--br-line)" }}>
          {rows.map((r) => (
            <div key={r.title} className="grid grid-cols-12 items-center px-4 py-3.5" style={{ borderColor: "var(--br-line)" }}>
              <span className="col-span-6 truncate pr-2 text-[13.5px] font-medium" style={{ color: "var(--br-ink)" }}>
                {r.title}
              </span>
              <span className="col-span-2 hidden text-[13px] sm:block" style={{ color: "var(--br-ink-2)" }}>
                {r.group}
              </span>
              <span className="col-span-3 sm:col-span-2">
                <span className="br-mono inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium" style={formatChipStyle(r.format)}>
                  {r.format}
                </span>
              </span>
              <span className="br-mono col-span-3 text-right text-[12.5px] tabular-nums sm:col-span-2" style={{ color: "var(--br-ink-2)" }}>
                {r.downloads}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TabGroupsPanel() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("KTPM-2026").catch(() => {});
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const members = [
    { initials: "MA", name: "Minh Anh", role: "Chủ nhóm", bg: "var(--br-word-bg)", color: "var(--br-word-text)" },
    { initials: "HN", name: "Hoàng Nam", role: "Quản trị", bg: "var(--br-excel-bg)", color: "var(--br-excel-text)" },
    { initials: "TH", name: "Thu Hà", role: "Chờ duyệt", bg: "var(--br-slide-bg)", color: "var(--br-slide-text)" },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col gap-3 lg:col-span-4">
        <span className="br-mono text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--br-cobalt)" }}>
          Quản lý nhóm học
        </span>
        <h3 className="br-display text-[24px] font-bold leading-[1.2] tracking-[-0.02em]" style={{ color: "var(--br-ink)" }}>
          Mời bạn bằng một mã ngắn gọn.
        </h3>
        <p className="text-[14.5px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
          Chia sẻ mã mời lớp học, duyệt yêu cầu tham gia và phân vai quản trị viên để giữ tài liệu luôn ngăn nắp.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-8">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-5 py-4"
          style={{ backgroundColor: "var(--br-cobalt-soft)", border: "1px solid var(--br-cobalt-border)" }}
        >
          <div>
            <p className="br-mono text-[11px] uppercase tracking-[0.06em]" style={{ color: "var(--br-cobalt)" }}>
              Mã mời Nhóm KTPM K24
            </p>
            <p className="br-mono mt-0.5 text-[22px] font-medium tracking-[0.04em]" style={{ color: "var(--br-ink)" }}>
              KTPM-2026
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="br-focus inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors"
            style={{
              backgroundColor: copied ? "#047857" : "var(--br-cobalt)",
              color: "#ffffff",
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? "check" : "clip"}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.14, ease: BR_EASE_OUT }}
                className="inline-flex"
              >
                {copied ? <CheckIcon className="size-4" aria-hidden /> : <ClipboardDocumentIcon className="size-4" aria-hidden />}
              </motion.span>
            </AnimatePresence>
            <span>{copied ? "Đã sao chép" : "Sao chép mã"}</span>
          </button>
        </div>

        <div className="divide-y rounded-[14px]" style={{ border: "1px solid var(--br-line)", borderColor: "var(--br-line)" }}>
          {members.map((m) => (
            <div key={m.name} className="flex items-center gap-3.5 px-5 py-3.5" style={{ borderColor: "var(--br-line)" }}>
              <span
                className="br-mono grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-medium"
                style={{ backgroundColor: "var(--br-well)", color: "var(--br-ink)" }}
              >
                {m.initials}
              </span>
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium" style={{ color: "var(--br-ink)" }}>
                {m.name}
              </span>
              <span className="br-mono rounded-full px-3 py-1 text-[11px] font-medium" style={{ backgroundColor: m.bg, color: m.color }}>
                {m.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const BRIGHT_FOLDERS = [
  { id: "bg", name: "Bài giảng", count: "18 tệp", preview: "Chương 4 · Kiến trúc phân tầng.pdf", pages: "Trang 4 / 28" },
  { id: "gk", name: "Đề giữa kỳ", count: "12 tệp", preview: "Đề giữa kỳ KTPM 2025.pdf", pages: "Trang 1 / 6" },
  { id: "lab", name: "Lab thực hành", count: "9 tệp", preview: "Hướng dẫn Lab 02 · API.docx", pages: "Trang 2 / 14" },
  { id: "ck", name: "Ôn tập cuối kỳ", count: "15 tệp", preview: "Đề cương tổng hợp cuối kỳ.pptx", pages: "Slide 9 / 42" },
];

function TabFoldersPanel() {
  const [folderId, setFolderId] = useState("bg");
  const [favorited, setFavorited] = useState(true);
  const prefersReduced = useReducedMotion();
  const current = BRIGHT_FOLDERS.find((f) => f.id === folderId) ?? BRIGHT_FOLDERS[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col gap-3 lg:col-span-4">
        <span className="br-mono text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--br-cobalt)" }}>
          Thư mục &amp; Xem trước
        </span>
        <h3 className="br-display text-[24px] font-bold leading-[1.2] tracking-[-0.02em]" style={{ color: "var(--br-ink)" }}>
          Mỗi môn một cây thư mục gọn gàng.
        </h3>
        <p className="text-[14.5px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
          Nhấp chọn từng thư mục để xem trước tài liệu bên trong, tải về máy hoặc đánh dấu yêu thích để ôn tập lại nhanh.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 lg:col-span-8">
        <div className="flex flex-col gap-2 sm:col-span-5">
          {BRIGHT_FOLDERS.map((folder) => {
            const active = folder.id === folderId;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setFolderId(folder.id)}
                className="br-focus flex items-center gap-3 rounded-[12px] px-4 py-3 text-left transition-colors"
                style={{
                  backgroundColor: active ? "var(--br-cobalt-soft)" : "var(--br-subtle)",
                  border: active ? "1px solid var(--br-cobalt-border)" : "1px solid var(--br-line)",
                }}
              >
                {active ? (
                  <FolderOpenIcon className="size-5 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
                ) : (
                  <FolderIcon className="size-5 shrink-0" style={{ color: "var(--br-ink-3)" }} aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold" style={{ color: "var(--br-ink)" }}>
                  {folder.name}
                </span>
                <span className="br-mono text-[11px]" style={{ color: "var(--br-ink-3)" }}>
                  {folder.count}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-[14px] p-5 sm:col-span-7"
          style={{ backgroundColor: "var(--br-subtle)", border: "1px solid var(--br-line)" }}
        >
          <div className="flex items-center gap-2.5">
            <DocumentTextIcon className="size-5 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
            <div className="min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.id}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: BR_EASE_OUT }}
                  className="block truncate text-[14px] font-semibold"
                  style={{ color: "var(--br-ink)" }}
                >
                  {current.preview}
                </motion.span>
              </AnimatePresence>
            </div>
            <button
              type="button"
              onClick={() => setFavorited((v) => !v)}
              aria-label={favorited ? "Bỏ đánh dấu yêu thích" : "Đánh dấu yêu thích"}
              aria-pressed={favorited}
              className="br-focus grid size-8 place-items-center rounded-full transition-colors"
              style={{
                backgroundColor: favorited ? "var(--br-pdf-bg)" : "#ffffff",
                color: favorited ? "var(--br-pdf-text)" : "var(--br-ink-3)",
                border: "1px solid var(--br-line)",
              }}
            >
              <motion.span
                key={favorited ? "fav-on" : "fav-off"}
                initial={prefersReduced ? undefined : { scale: 0.8 }}
                animate={prefersReduced ? undefined : { scale: favorited ? [1, 1.22, 1] : 1 }}
                transition={BR_SPRING_POP}
                className="inline-flex"
              >
                {favorited ? <HeartSolidIcon className="size-4" aria-hidden /> : <HeartIcon className="size-4" aria-hidden />}
              </motion.span>
            </button>
          </div>

          <div className="flex flex-col gap-2 rounded-[10px] p-4" style={{ backgroundColor: "#ffffff", border: "1px solid var(--br-line)" }}>
            <div className="h-2.5 w-3/5 rounded-full" style={{ backgroundColor: "var(--br-line-strong)" }} />
            <div className="h-2 w-full rounded-full" style={{ backgroundColor: "var(--br-well)" }} />
            <div className="h-2 w-11/12 rounded-full" style={{ backgroundColor: "var(--br-well)" }} />
            <div className="h-2 w-4/5 rounded-full" style={{ backgroundColor: "var(--br-well)" }} />
          </div>

          <div className="flex items-center justify-between text-[12px]" style={{ color: "var(--br-ink-3)" }}>
            <AnimatePresence mode="wait">
              <motion.span
                key={current.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="br-mono tabular-nums"
              >
                {current.pages}
              </motion.span>
            </AnimatePresence>
            <span className="flex items-center gap-3">
              <ArrowDownTrayIcon className="size-4" aria-hidden />
              <ArrowsPointingOutIcon className="size-4" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabCommunityPanel() {
  const peers = [
    { initials: "QB", name: "Quốc Bảo", detail: "CNTT · ĐH Bách khoa", mutual: "5 bạn chung" },
    { initials: "NL", name: "Ngọc Linh", detail: "Khoa học dữ liệu", mutual: "3 bạn chung" },
  ];
  const savedDocs: { title: string; format: DocFormat; course: string }[] = [
    { title: "Giáo trình CTDL & Giải thuật.pdf", format: "PDF", course: "Khoa học máy tính" },
    { title: "Slide Mạng máy tính Ch4.pptx", format: "Slide", course: "Hệ thống máy tính" },
    { title: "Tổng hợp chuẩn hóa CSDL.docx", format: "Word", course: "Cơ sở dữ liệu" },
  ];
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-[14px] p-5" style={{ backgroundColor: "var(--br-subtle)", border: "1px solid var(--br-line)" }}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[14px] font-semibold" style={{ color: "var(--br-ink)" }}>
            <UsersIcon className="size-4" style={{ color: "var(--br-cobalt)" }} aria-hidden />
            Gợi ý bạn học cùng ngành
          </span>
          <span className="br-mono text-[11px]" style={{ color: "var(--br-ink-3)" }}>Cộng đồng</span>
        </div>
        {peers.map((p) => (
          <div key={p.name} className="flex items-center gap-3 rounded-[12px] p-3" style={{ backgroundColor: "#ffffff", border: "1px solid var(--br-line)" }}>
            <span className="br-mono grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-medium" style={{ backgroundColor: "var(--br-cobalt-soft)", color: "var(--br-cobalt)" }}>
              {p.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold" style={{ color: "var(--br-ink)" }}>{p.name}</p>
              <p className="truncate text-[12px]" style={{ color: "var(--br-ink-2)" }}>{p.detail} · {p.mutual}</p>
            </div>
            <span className="rounded-full px-3 py-1 text-[11.5px] font-medium" style={{ backgroundColor: "var(--br-well)", color: "var(--br-ink)" }}>
              Theo dõi
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-[14px] p-5" style={{ backgroundColor: "var(--br-subtle)", border: "1px solid var(--br-line)" }}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[14px] font-semibold" style={{ color: "var(--br-ink)" }}>
            <HeartSolidIcon className="size-4" style={{ color: "var(--br-pdf-text)" }} aria-hidden />
            Tài liệu đã lưu để ôn thi
          </span>
          <span className="br-mono text-[11px]" style={{ color: "var(--br-ink-3)" }}>Đã lưu</span>
        </div>
        <div className="flex flex-col gap-2">
          {savedDocs.map((doc) => (
            <div
              key={doc.title}
              className="flex items-center gap-3 rounded-[12px] px-3.5 py-2.5"
              style={{ backgroundColor: "#ffffff", border: "1px solid var(--br-line)" }}
            >
              <span
                className="br-mono shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
                style={formatChipStyle(doc.format)}
              >
                {doc.format}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold" style={{ color: "var(--br-ink)" }}>
                  {doc.title}
                </p>
                <p className="truncate text-[11.5px]" style={{ color: "var(--br-ink-3)" }}>
                  {doc.course}
                </p>
              </div>
              <HeartSolidIcon className="size-4 shrink-0" style={{ color: "var(--br-pdf-text)" }} aria-hidden />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. DAYLIGHT AI INSPECTOR — 3-scope switching + clickable source pulse
   ========================================================================== */

interface BrightScope {
  id: "system" | "group" | "doc";
  label: string;
  question: string;
  answer: string;
  sourceLabel: string;
  paragraphs: { id: string; text: string }[];
  citedId: string;
}

const BRIGHT_SCOPES: BrightScope[] = [
  {
    id: "system",
    label: "Toàn hệ thống",
    question: "Sự khác nhau giữa cây AVL và cây Đỏ-Đen?",
    answer:
      "Cây AVL cân bằng chặt chẽ hơn nên đọc nhanh hơn khi dữ liệu ít thay đổi; cây Đỏ-Đen giảm số phép xoay khi chèn và xóa thường xuyên.",
    sourceLabel: "Giáo trình CTDL.pdf · Tr. 42",
    paragraphs: [
      { id: "s1", text: "Cây nhị phân tìm kiếm tự cân bằng giúp giữ độ cao cây luôn ở mức O(log n) ngay cả trong trường hợp dữ liệu chèn theo thứ tự." },
      { id: "s2", text: "Cây AVL kiểm soát độ lệch chiều cao tối đa là 1, tối ưu cho truy vấn đọc; cây Đỏ-Đen cho phép lệch lỏng hơn để tăng tốc ghi." },
    ],
    citedId: "s2",
  },
  {
    id: "group",
    label: "Trong nhóm học",
    question: "Nội dung ôn tập giữa kỳ của nhóm KTPM gồm gì?",
    answer:
      "Bao gồm quy trình Agile/Scrum, đặc tả yêu cầu phần mềm, biểu đồ ca sử dụng (Use Case) và kiến trúc phân tầng theo đề cương nhóm đã ghim.",
    sourceLabel: "Đề cương giữa kỳ KTPM.docx",
    paragraphs: [
      { id: "g1", text: "Thư mục Bài giảng và Ôn tập cuối kỳ được cập nhật định kỳ mỗi tuần bởi chủ nhóm và phó nhóm." },
      { id: "g2", text: "Trọng tâm giữa kỳ: quy trình phát triển Agile/Scrum, đặc tả yêu cầu chức năng, sơ đồ Use Case và kiến trúc phân tầng." },
    ],
    citedId: "g2",
  },
  {
    id: "doc",
    label: "Từng tài liệu",
    question: "Khi nào một lược đồ đạt chuẩn 3NF?",
    answer:
      "Khi lược đồ đã thỏa mãn dạng chuẩn 2NF và không còn bất kỳ phụ thuộc bắc cầu nào từ khóa chính sang thuộc tính không khóa.",
    sourceLabel: "Chuẩn hóa 3NF.pdf · Tr. 12",
    paragraphs: [
      { id: "d1", text: "Dạng chuẩn 2NF đảm bảo mọi thuộc tính không khóa phụ thuộc đầy đủ vào toàn bộ khóa chính." },
      { id: "d2", text: "Một lược đồ quan hệ ở dạng chuẩn 3NF khi đã đạt 2NF và không tồn tại phụ thuộc bắc cầu từ khóa chính sang thuộc tính không khóa." },
    ],
    citedId: "d2",
  },
];

export function BrightAIInspector() {
  const [[scopeId, direction], setScopeState] = useState<[BrightScope["id"], number]>(["doc", 1]);
  const [highlightTick, setHighlightTick] = useState(0);
  const prefersReduced = useReducedMotion();
  const scope = BRIGHT_SCOPES.find((s) => s.id === scopeId) ?? BRIGHT_SCOPES[0];

  const handleSelectScope = (nextId: BrightScope["id"]) => {
    if (nextId === scopeId) return;
    const prevIdx = BRIGHT_SCOPES.findIndex((s) => s.id === scopeId);
    const nextIdx = BRIGHT_SCOPES.findIndex((s) => s.id === nextId);
    setScopeState([nextId, nextIdx > prevIdx ? 1 : -1]);
  };

  const scopeVariants = {
    enter: (dir: number) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * 18 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * -14 },
  };

  return (
    <div className="br-stage overflow-hidden rounded-[20px]">
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
        style={{ borderBottom: "1px solid var(--br-line)", backgroundColor: "#ffffff" }}
      >
        <div
          role="tablist"
          aria-label="Chọn phạm vi trợ lý AI"
          className="inline-flex flex-wrap gap-1 rounded-[12px] p-1"
          style={{ backgroundColor: "var(--br-well)" }}
        >
          {BRIGHT_SCOPES.map((item) => {
            const active = item.id === scope.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectScope(item.id)}
                className="br-focus relative rounded-[9px] px-3.5 py-1.5 text-[13px] font-medium transition-colors"
                style={{ color: active ? "var(--br-ink)" : "var(--br-ink-2)" }}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "bright-ai-pill"}
                    transition={BR_SPRING_PILL}
                    className="absolute inset-0 rounded-[9px]"
                    style={{ backgroundColor: "#ffffff", boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)" }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
        <span className="br-mono text-[11.5px]" style={{ color: "var(--br-cobalt)" }}>
          Trích dẫn đối chiếu trực tiếp
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* AI answer */}
        <div className="flex flex-col justify-between gap-5 p-6 lg:col-span-5" style={{ backgroundColor: "#ffffff", borderRight: "1px solid var(--br-line)" }}>
          <div className="flex flex-col gap-3 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: "var(--br-cobalt)" }}>
              <ChatBubbleLeftRightIcon className="size-4" aria-hidden />
              Câu hỏi &amp; trả lời
            </span>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={scope.id}
                custom={direction}
                variants={scopeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={prefersReduced ? { duration: 0.16 } : { duration: 0.22, ease: BR_EASE_OUT }}
                className="flex flex-col gap-3"
              >
                <p className="rounded-[12px] px-4 py-3 text-[14px] font-semibold" style={{ backgroundColor: "var(--br-subtle)", color: "var(--br-ink)", border: "1px solid var(--br-line)" }}>
                  {scope.question}
                </p>
                <p className="text-[14.5px] leading-[1.68]" style={{ color: "var(--br-ink-2)" }}>
                  {scope.answer}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            onClick={() => setHighlightTick((t) => t + 1)}
            className="br-focus flex items-center justify-between gap-2 rounded-[12px] px-4 py-2.5 text-left transition-colors"
            style={{
              backgroundColor: "var(--br-cobalt-soft)",
              border: "1px solid var(--br-cobalt-border)",
              color: "var(--br-cobalt-hover)",
            }}
          >
            <span className="flex items-center gap-2 text-[13px] font-medium">
              <DocumentTextIcon className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{scope.sourceLabel}</span>
            </span>
            <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden />
          </motion.button>
        </div>

        {/* Source excerpt */}
        <div className="flex flex-col gap-3 overflow-hidden p-6 lg:col-span-7" style={{ backgroundColor: "var(--br-subtle)" }}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold" style={{ color: "var(--br-ink)" }}>
              Trích đoạn từ tài liệu nguồn
            </span>
            <span className="br-mono text-[11px]" style={{ color: "var(--br-ink-3)" }}>
              Nhấn nguồn để làm nổi bật
            </span>
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={scope.id}
              custom={direction}
              variants={scopeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={prefersReduced ? { duration: 0.16 } : { duration: 0.22, ease: BR_EASE_OUT }}
              className="flex flex-col gap-3"
            >
              {scope.paragraphs.map((p) => {
                const isCited = p.id === scope.citedId;
                return (
                  <motion.div
                    key={`${p.id}-${isCited ? highlightTick : 0}`}
                    animate={
                      isCited && !prefersReduced && highlightTick > 0
                        ? {
                            scale: [0.992, 1.008, 1],
                            boxShadow: [
                              "0 0 0 0 rgba(37, 99, 235, 0.28)",
                              "0 0 0 6px rgba(37, 99, 235, 0.08)",
                              "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.08)",
                            ],
                          }
                        : undefined
                    }
                    transition={{ duration: 0.34, ease: BR_EASE_OUT }}
                    className="rounded-[12px] p-4 text-[14px] leading-[1.68]"
                    style={{
                      backgroundColor: isCited ? "#ffffff" : "rgba(255, 255, 255, 0.7)",
                      border: isCited ? "1px solid var(--br-cobalt-border)" : "1px solid var(--br-line)",
                      borderLeft: isCited ? "3px solid var(--br-cobalt)" : "1px solid var(--br-line)",
                      color: isCited ? "var(--br-ink)" : "var(--br-ink-2)",
                      boxShadow: isCited ? "var(--br-shadow-card)" : undefined,
                    }}
                  >
                    {p.text}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
