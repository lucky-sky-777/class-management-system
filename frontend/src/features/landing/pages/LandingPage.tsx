import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  AcademicCapIcon,
  ArrowRightIcon,
  Bars2Icon,
  ChatBubbleLeftRightIcon,
  ChevronDownIcon,
  FolderOpenIcon,
  HeartIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  ShieldCheckIcon,
  UsersIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { site } from "@/content/site";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import {
  AnimatedMetric,
  ScrollReveal,
  WaveItem,
} from "../components/BrightMotion";
import { BR_EASE_OUT } from "../utils/motion";
import {
  BrightAIInspector,
  BrightTabbedShowcase,
  HeroSearchSandbox,
} from "../components/BrightShowcase";
import "../styles/bright.css";

const CAPABILITY_CHIPS = [
  { label: "PDF", bg: "var(--br-pdf-bg)", color: "var(--br-pdf-text)" },
  { label: "Word", bg: "var(--br-word-bg)", color: "var(--br-word-text)" },
  { label: "Slide", bg: "var(--br-slide-bg)", color: "var(--br-slide-text)" },
  { label: "Excel", bg: "var(--br-excel-bg)", color: "var(--br-excel-text)" },
];

const METRICS = [
  { value: 4, label: "Định dạng học liệu", detail: "PDF, Word, Slide & Excel" },
  { value: 3, label: "Ngữ cảnh trợ lý AI", detail: "Hệ thống, Nhóm, Từng tệp" },
  { value: 3, label: "Cách thức đăng nhập", detail: "Nội bộ, Google & Mezon" },
  { value: 3, label: "Cấp phân quyền nhóm", detail: "Chủ nhóm, Quản trị & Thành viên" },
];

const TIMELINE_STEPS = [
  {
    num: "1",
    title: "Đăng nhập trong một chạm",
    body: "Sử dụng tài khoản Google, Mezon hoặc đăng ký tài khoản iClass và chọn ngành học để nhận gợi ý sát nhu cầu.",
  },
  {
    num: "2",
    title: "Tạo hoặc tham gia nhóm",
    body: "Lập nhóm học mới cho môn đang học, hoặc nhập mã mời từ lớp trưởng để truy cập ngay kho thư mục chung.",
  },
  {
    num: "3",
    title: "Tra cứu và hỏi đáp AI",
    body: "Tìm nhanh theo nội dung, lưu tài liệu quan trọng và mở trợ lý AI ngay bên cạnh tệp đang đọc.",
  },
];

const DAYLIGHT_FEATURES = [
  {
    title: "Lọc đa định dạng",
    body: "Thu hẹp kết quả theo PDF, Word, Slide hoặc Excel và quản lý lịch sử tìm kiếm cá nhân ngay trên trang chủ.",
    Icon: MagnifyingGlassIcon,
  },
  {
    title: "Hội thoại lưu theo ngữ cảnh",
    body: "Mỗi cuộc trò chuyện với trợ lý AI gắn đúng tài liệu hoặc nhóm học và có thể xóa lịch sử bất kỳ lúc nào.",
    Icon: ChatBubbleLeftRightIcon,
  },
  {
    title: "Quản lý thư mục linh hoạt",
    body: "Tạo thư mục mới, đổi tên tệp, tải lên học liệu và chuyển đổi nhanh giữa chế độ lưới và danh sách.",
    Icon: FolderOpenIcon,
  },
  {
    title: "Tài liệu đã lưu",
    body: "Đánh dấu những tài liệu quan trọng để ôn tập lại nhanh trong mục Đã lưu mà không cần tìm kiếm từ đầu.",
    Icon: HeartIcon,
  },
  {
    title: "Kiểm soát truy cập nhóm",
    body: "Chủ nhóm duyệt yêu cầu tham gia, cấp quyền quản trị viên và quản lý danh sách thành viên rõ ràng.",
    Icon: ShieldCheckIcon,
  },
  {
    title: "Giao diện Sáng & Tối",
    body: "Tự động theo hệ thống hoặc chuyển nhanh trong thanh công cụ, giữ độ tương phản dễ đọc khi học khuya.",
    Icon: MoonIcon,
  },
];

const FAQ_ITEMS = [
  {
    q: "Tôi có thể đăng nhập iClass bằng những cách nào?",
    a: "iClass hỗ trợ đăng nhập bằng tài khoản nội bộ (tên đăng nhập và mật khẩu) hoặc đăng nhập nhanh qua Google và Mezon. Bạn có thể tạo tài khoản mới qua quy trình 3 bước ngắn gọn.",
  },
  {
    q: "Trợ lý AI trả lời dựa trên nguồn dữ liệu nào?",
    a: "Tùy theo nơi bạn mở khung trò chuyện, trợ lý AI có thể tra cứu trên toàn bộ kho học liệu mở, trong phạm vi một nhóm học cụ thể, hoặc đọc sâu một tài liệu bạn đang xem và dẫn lại tệp nguồn tương ứng.",
  },
  {
    q: "Cách tạo và mời bạn bè vào nhóm học mới ra sao?",
    a: "Sau khi đăng nhập, mở mục Nhóm học và chọn Tạo nhóm học mới. Hệ thống sẽ tạo mã mời riêng để bạn gửi cho bạn học nhập mã và chờ chủ nhóm duyệt.",
  },
  {
    q: "Hệ thống hỗ trợ những định dạng tài liệu nào?",
    a: "Kho học liệu và các thư mục nhóm học hỗ trợ PDF, Word (doc/docx), Slide (ppt/pptx) và Excel (xls/xlsx), kèm trình xem trước trực tiếp và chế độ toàn màn hình.",
  },
  {
    q: "Tôi có thể sử dụng iClass vào ban đêm hoặc trên điện thoại không?",
    a: "Có. Toàn bộ giao diện hỗ trợ chuyển đổi Sáng/Tối mượt mà theo hệ thống hoặc nút bật tắt, đồng thời tự động thích nghi cho màn hình điện thoại với thanh điều hướng gọn gàng.",
  },
];

function BrightLink({
  href,
  className,
  style,
  onClick,
  onAnchorClick,
  children,
}: {
  href: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  onAnchorClick?: (selector: string) => void;
  children: React.ReactNode;
}) {
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className={className}
        style={style}
        onClick={(e) => {
          if (onAnchorClick) {
            e.preventDefault();
            onAnchorClick(href);
          }
          onClick?.();
        }}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} style={style} onClick={onClick}>
      {children}
    </Link>
  );
}

export function LandingPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const prefersReduced = useReducedMotion();

  const lenisRef = useRef<Lenis | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  // Top scroll progress hairline
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  // Subtle parallax depth in hero
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const washY = useTransform(heroProgress, [0, 1], [0, 44]);
  const sandboxY = useTransform(heroProgress, [0, 1], [0, -14]);
  const sandboxScale = useTransform(heroProgress, [0, 1], [1, 0.986]);

  useEffect(() => {
    document.title = site.meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", site.meta.description);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Inertial smooth scroll (fine pointer desktop only, respects reduced motion)
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const instance = new Lenis({
      autoRaf: true,
      lerp: 0.095,
      allowNestedScroll: true,
    });
    lenisRef.current = instance;

    return () => {
      instance.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleAnchorClick = useCallback(
    (selector: string) => {
      if (selector === "#top") {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
        }
        return;
      }

      const target = document.querySelector<HTMLElement>(selector);
      if (!target) return;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -76 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      }
    },
    [prefersReduced],
  );

  const primaryCta = isAuthenticated
    ? { label: "Vào không gian học", href: site.links.app }
    : { label: "Bắt đầu miễn phí", href: site.links.register };

  const secondaryCta = isAuthenticated
    ? { label: "Nhóm học của tôi", href: site.links.classes }
    : { label: "Đăng nhập", href: site.links.login };

  return (
    <MotionConfig reducedMotion="user">
      <div className="ic-bright min-h-svh">
        {/* 1. STICKY PURE-WHITE HEADER */}
        <header
          className="sticky top-0 z-40 transition-colors"
          style={{
            backgroundColor: scrolled ? "rgba(255, 255, 255, 0.92)" : "#ffffff",
            borderBottom: scrolled ? "1px solid var(--br-line)" : "1px solid transparent",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <BrightLink
              href={site.links.top}
              onAnchorClick={handleAnchorClick}
              className="br-focus flex items-center gap-2.5 rounded-full"
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-[10px]"
                style={{ backgroundColor: "var(--br-cobalt)", color: "#ffffff" }}
              >
                <AcademicCapIcon className="size-[18px]" aria-hidden />
              </span>
              <span
                translate="no"
                className="br-display text-[19px] font-bold tracking-[-0.03em]"
                style={{ color: "var(--br-ink)" }}
              >
                {site.name}
              </span>
            </BrightLink>

            <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 lg:flex">
              {site.nav.map((item) => (
                <BrightLink
                  key={item.href}
                  href={item.href}
                  onAnchorClick={handleAnchorClick}
                  className="br-nav-link br-focus rounded-full px-1 py-1 text-[14px] font-medium"
                  style={{ color: "var(--br-ink-2)" }}
                >
                  {item.label}
                </BrightLink>
              ))}
            </nav>

            <div className="hidden items-center gap-2.5 lg:flex">
              <BrightLink
                href={secondaryCta.href}
                className="br-btn-secondary br-focus inline-flex h-10 items-center rounded-full px-4 text-[13.5px] font-medium"
              >
                {secondaryCta.label}
              </BrightLink>
              <BrightLink
                href={primaryCta.href}
                className="br-btn-primary br-focus inline-flex h-10 items-center rounded-full px-5 text-[13.5px] font-semibold"
              >
                {primaryCta.label}
              </BrightLink>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={mobileMenuOpen}
              className="br-focus grid size-10 place-items-center rounded-full lg:hidden"
              style={{ backgroundColor: "var(--br-subtle)", border: "1px solid var(--br-line)", color: "var(--br-ink)" }}
            >
              {mobileMenuOpen ? <XMarkIcon className="size-5" aria-hidden /> : <Bars2Icon className="size-5" aria-hidden />}
            </button>
          </div>

          {/* Scroll progress hairline */}
          {!prefersReduced && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left"
              style={{
                scaleX: smoothProgress,
                backgroundColor: "var(--br-cobalt)",
                opacity: scrolled ? 0.85 : 0,
              }}
            />
          )}

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: BR_EASE_OUT }}
                className="lg:hidden"
                style={{ backgroundColor: "#ffffff", borderTop: "1px solid var(--br-line)", borderBottom: "1px solid var(--br-line)" }}
              >
                <div className="mx-auto flex max-w-[1280px] flex-col gap-1 px-5 py-4">
                  {site.nav.map((item) => (
                    <BrightLink
                      key={item.href}
                      href={item.href}
                      onAnchorClick={handleAnchorClick}
                      onClick={() => setMobileMenuOpen(false)}
                      className="br-focus rounded-[10px] px-3 py-2.5 text-[15px] font-medium"
                      style={{ color: "var(--br-ink)" }}
                    >
                      {item.label}
                    </BrightLink>
                  ))}
                  <div className="mt-3 flex flex-col gap-2 pt-3" style={{ borderTop: "1px solid var(--br-line)" }}>
                    <BrightLink
                      href={primaryCta.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="br-btn-primary br-focus inline-flex h-11 items-center justify-center rounded-full text-[14px] font-semibold"
                    >
                      {primaryCta.label}
                    </BrightLink>
                    <BrightLink
                      href={secondaryCta.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="br-btn-secondary br-focus inline-flex h-11 items-center justify-center rounded-full text-[14px] font-medium"
                    >
                      {secondaryCta.label}
                    </BrightLink>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. SEARCH-FIRST DAYLIGHT HERO */}
          <section ref={heroRef} id="top" className="br-dot-grid relative">
            <motion.div
              className="br-hero-wash pointer-events-none absolute inset-0"
              style={prefersReduced ? undefined : { y: washY }}
              aria-hidden
            />
            <div className="relative mx-auto max-w-[1280px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:px-10 lg:pt-20">
              {/* Choreographed wave opening */}
              <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.42, ease: BR_EASE_OUT }}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-medium"
                  style={{
                    backgroundColor: "var(--br-cobalt-soft)",
                    border: "1px solid var(--br-cobalt-border)",
                    color: "var(--br-cobalt)",
                  }}
                >
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: "var(--br-cobalt)" }} />
                  Không gian học liệu mở &amp; nhóm học cho sinh viên
                </motion.span>

                <motion.h1
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.2 }
                      : { duration: 0.62, delay: 0.04, ease: BR_EASE_OUT }
                  }
                  className="br-display mt-6 text-[clamp(2.5rem,5.6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.035em]"
                  style={{ color: "var(--br-ink)" }}
                >
                  Tìm đúng tri thức.
                  <span className="block" style={{ color: "var(--br-cobalt)" }}>
                    Học nhóm nhẹ tênh.
                  </span>
                </motion.h1>

                <motion.p
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.2 }
                      : { duration: 0.54, delay: 0.11, ease: BR_EASE_OUT }
                  }
                  className="mt-5 max-w-[56ch] text-[16.5px] leading-[1.68] sm:text-[17.5px]"
                  style={{ color: "var(--br-ink-2)" }}
                >
                  Tìm kiếm trực tiếp theo nội dung bên trong PDF, Word, Slide và Excel, hỏi đáp cùng trợ lý AI có trích dẫn nguồn và quản lý toàn bộ tài liệu lớp trên một giao diện sáng rõ.
                </motion.p>

                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.2 }
                      : { duration: 0.48, delay: 0.17, ease: BR_EASE_OUT }
                  }
                  className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
                >
                  <BrightLink
                    href={primaryCta.href}
                    className="br-btn-primary br-focus inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold"
                  >
                    <span>{primaryCta.label}</span>
                    <ArrowRightIcon className="br-arrow size-4" aria-hidden />
                  </BrightLink>
                  <BrightLink
                    href={secondaryCta.href}
                    className="br-btn-secondary br-focus inline-flex h-12 items-center justify-center rounded-full px-7 text-[15px] font-medium"
                  >
                    {secondaryCta.label}
                  </BrightLink>
                </motion.div>
              </div>

              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReduced
                    ? { duration: 0.22 }
                    : { duration: 0.64, delay: 0.21, ease: BR_EASE_OUT }
                }
                style={prefersReduced ? undefined : { y: sandboxY, scale: sandboxScale }}
                className="mx-auto mt-12 max-w-[1060px] sm:mt-14"
              >
                <HeroSearchSandbox />
              </motion.div>
            </div>
          </section>

          {/* 3. CLEAN FORMAT & AUTH STRIP */}
          <section
            style={{
              backgroundColor: "var(--br-subtle)",
              borderTop: "1px solid var(--br-line)",
              borderBottom: "1px solid var(--br-line)",
            }}
          >
            <h2 className="sr-only">Định dạng và tiện ích hỗ trợ</h2>
            <ScrollReveal distance={10}>
              <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 sm:px-8 lg:justify-between lg:px-10">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="mr-1 text-[13px] font-medium" style={{ color: "var(--br-ink-3)" }}>
                    Hỗ trợ học liệu:
                  </span>
                  {CAPABILITY_CHIPS.map((chip) => (
                    <span
                      key={chip.label}
                      className="br-mono rounded-full px-3 py-1 text-[12px] font-medium"
                      style={{ backgroundColor: chip.bg, color: chip.color }}
                    >
                      {chip.label}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] font-medium" style={{ color: "var(--br-ink-2)" }}>
                  <span>Đăng nhập Google &amp; Mezon</span>
                  <span aria-hidden style={{ color: "var(--br-line-strong)" }}>·</span>
                  <span>Trợ lý AI có trích dẫn nguồn</span>
                  <span aria-hidden style={{ color: "var(--br-line-strong)" }}>·</span>
                  <span>Hỗ trợ di động &amp; chế độ tối</span>
                </div>
              </div>
            </ScrollReveal>
          </section>

          {/* 4. INTERACTIVE 4-TAB PRODUCT CANVAS */}
          <section id="tinh-nang" style={{ backgroundColor: "#ffffff" }}>
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <ScrollReveal className="mx-auto mb-10 max-w-[660px] text-center">
                <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                  Khám phá tính năng
                </p>
                <h2
                  className="br-display mt-3 text-[clamp(1.95rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em]"
                  style={{ color: "var(--br-ink)" }}
                >
                  Mọi công cụ học tập gói gọn trong một giao diện sáng rõ.
                </h2>
              </ScrollReveal>

              <ScrollReveal delay={0.06} distance={22}>
                <BrightTabbedShowcase />
              </ScrollReveal>
            </div>
          </section>

          {/* 5. DAYLIGHT AI INSPECTOR */}
          <section
            id="tro-ly-ai"
            style={{
              backgroundColor: "var(--br-subtle)",
              borderTop: "1px solid var(--br-line)",
              borderBottom: "1px solid var(--br-line)",
            }}
          >
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <ScrollReveal className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                    Trợ lý học tập AI
                  </p>
                  <h2
                    className="br-display mt-3 text-[clamp(1.95rem,3.4vw,2.9rem)] font-bold leading-[1.1] tracking-[-0.03em]"
                    style={{ color: "var(--br-ink)" }}
                  >
                    Hỏi đúng phạm vi bạn chọn.{" "}
                    <span style={{ color: "var(--br-ink-2)" }}>Luôn dẫn về đoạn nguồn.</span>
                  </h2>
                </div>
                <p className="text-[15.5px] leading-[1.65] lg:col-span-5" style={{ color: "var(--br-ink-2)" }}>
                  Chuyển đổi mượt mà giữa ba ngữ cảnh dữ liệu và nhấp vào nguồn trích dẫn để đối chiếu trực tiếp ngay bên cạnh.
                </p>
              </ScrollReveal>

              <ScrollReveal delay={0.06} distance={22}>
                <BrightAIInspector />
              </ScrollReveal>
            </div>
          </section>

          {/* 6. 3-STEP HORIZONTAL TIMELINE */}
          <section id="quy-trinh" style={{ backgroundColor: "#ffffff" }}>
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <ScrollReveal className="mx-auto mb-14 max-w-[620px] text-center">
                <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                  Quy trình bắt đầu
                </p>
                <h2
                  className="br-display mt-3 text-[clamp(1.95rem,3.3vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em]"
                  style={{ color: "var(--br-ink)" }}
                >
                  Ba bước đơn giản để học nhóm hiệu quả.
                </h2>
              </ScrollReveal>

              <div className="relative grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
                {/* Animated connector line on desktop */}
                <motion.div
                  aria-hidden
                  initial={prefersReduced ? undefined : { scaleX: 0 }}
                  whileInView={prefersReduced ? undefined : { scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.72, ease: BR_EASE_OUT }}
                  className="pointer-events-none absolute left-[16%] right-[16%] top-6 hidden h-[2px] origin-left md:block"
                  style={{ backgroundColor: "var(--br-cobalt-border)" }}
                />
                {TIMELINE_STEPS.map((step, idx) => (
                  <WaveItem key={step.num} index={idx} className="relative flex flex-col items-center text-center md:px-4">
                    <span
                      className="br-display relative z-10 grid size-12 place-items-center rounded-full text-[18px] font-bold"
                      style={{
                        backgroundColor: "var(--br-cobalt)",
                        color: "#ffffff",
                        boxShadow: "0 0 0 6px #ffffff, 0 6px 16px -6px rgba(37, 99, 235, 0.4)",
                      }}
                    >
                      {step.num}
                    </span>
                    <h3 className="br-display mt-5 text-[20px] font-bold leading-[1.3]" style={{ color: "var(--br-ink)" }}>
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-[34ch] text-[14.5px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
                      {step.body}
                    </p>
                  </WaveItem>
                ))}
              </div>
            </div>
          </section>

          {/* 7. FACTUAL 4-METRIC STRIP + 6-FEATURE DAYLIGHT GRID */}
          <section
            style={{
              backgroundColor: "var(--br-subtle)",
              borderTop: "1px solid var(--br-line)",
              borderBottom: "1px solid var(--br-line)",
            }}
          >
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              {/* 4-Metric bar */}
              <ScrollReveal className="mb-14">
                <div className="br-card grid grid-cols-1 divide-y rounded-[20px] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4" style={{ borderColor: "var(--br-line)" }}>
                  {METRICS.map((m, idx) => (
                    <div
                      key={m.label}
                      className="flex flex-col gap-1 p-6 sm:p-7"
                      style={{
                        borderLeft: idx > 0 ? "1px solid var(--br-line)" : undefined,
                        borderColor: "var(--br-line)",
                      }}
                    >
                      <AnimatedMetric
                        target={m.value}
                        className="br-display text-[36px] font-bold leading-none tracking-[-0.03em] tabular-nums"
                        style={{ color: "var(--br-cobalt)" }}
                      />
                      <span className="mt-2 text-[14.5px] font-semibold" style={{ color: "var(--br-ink)" }}>
                        {m.label}
                      </span>
                      <span className="text-[13px]" style={{ color: "var(--br-ink-3)" }}>
                        {m.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollReveal>

              <ScrollReveal className="mb-10 max-w-[600px]">
                <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                  Tiện ích mỗi ngày
                </p>
                <h2
                  className="br-display mt-2.5 text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em]"
                  style={{ color: "var(--br-ink)" }}
                >
                  Thiết kế cho tốc độ và sự tập trung.
                </h2>
              </ScrollReveal>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {DAYLIGHT_FEATURES.map(({ title, body, Icon }, idx) => (
                  <WaveItem key={title} index={idx}>
                    <article className="br-card br-card-lift flex h-full flex-col gap-3 rounded-[18px] p-6">
                      <span
                        className="grid size-10 place-items-center rounded-[12px]"
                        style={{ backgroundColor: "var(--br-cobalt-soft)", color: "var(--br-cobalt)" }}
                      >
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <h3 className="br-display mt-1 text-[17.5px] font-bold" style={{ color: "var(--br-ink)" }}>
                        {title}
                      </h3>
                      <p className="text-[14px] leading-[1.62]" style={{ color: "var(--br-ink-2)" }}>
                        {body}
                      </p>
                    </article>
                  </WaveItem>
                ))}
              </div>
            </div>
          </section>

          {/* 8. SPLIT FAQ ACCORDION */}
          <section id="hoi-dap" style={{ backgroundColor: "#ffffff" }}>
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <ScrollReveal className="lg:col-span-4">
                  <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                    Hỏi đáp
                  </p>
                  <h2
                    className="br-display mt-3 text-[clamp(1.9rem,3vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em]"
                    style={{ color: "var(--br-ink)" }}
                  >
                    Câu hỏi thường gặp.
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.62]" style={{ color: "var(--br-ink-2)" }}>
                    Giải đáp nhanh trước khi bạn đưa nhóm học của mình lên iClass.
                  </p>
                </ScrollReveal>

                <div className="flex flex-col gap-3 lg:col-span-8">
                  {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <WaveItem key={item.q} index={idx}>
                        <div
                          className="overflow-hidden rounded-[16px] transition-colors duration-200"
                          style={{
                            backgroundColor: isOpen ? "var(--br-subtle)" : "#ffffff",
                            border: isOpen ? "1px solid var(--br-cobalt-border)" : "1px solid var(--br-line)",
                          }}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                            className="br-focus flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                          >
                            <span className="br-display text-[16px] font-semibold leading-[1.4]" style={{ color: "var(--br-ink)" }}>
                              {item.q}
                            </span>
                            <ChevronDownIcon
                              className="size-5 shrink-0 transition-transform duration-200"
                              style={{
                                color: isOpen ? "var(--br-cobalt)" : "var(--br-ink-3)",
                                transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                                transitionTimingFunction: "var(--br-ease-out)",
                              }}
                              aria-hidden
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                                transition={{ duration: 0.24, ease: BR_EASE_OUT }}
                                className="overflow-hidden"
                              >
                                <p className="px-5 pb-5 text-[14.5px] leading-[1.68] sm:px-6" style={{ color: "var(--br-ink-2)" }}>
                                  {item.a}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </WaveItem>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 9. LUMINOUS CLOSING CTA BANNER */}
          <section style={{ backgroundColor: "#ffffff" }}>
            <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-4 sm:px-8 sm:pb-24 lg:px-10">
              <ScrollReveal distance={16} scale={0.985}>
                <div className="br-cta-surface rounded-[24px] px-6 py-14 text-center sm:px-12 sm:py-16">
                  <p className="br-mono text-[11.5px] font-medium uppercase tracking-[0.1em]" style={{ color: "var(--br-cobalt)" }}>
                    Bắt đầu ngay hôm nay
                  </p>
                  <h2
                    className="br-display mt-3 text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em]"
                    style={{ color: "var(--br-ink)" }}
                  >
                    Sẵn sàng cho học kỳ mới.
                  </h2>
                  <p className="mx-auto mt-4 max-w-[50ch] text-[16px] leading-[1.65]" style={{ color: "var(--br-ink-2)" }}>
                    Tạo tài khoản trong vài giây, gom gọn tài liệu của lớp và hỏi đáp trực tiếp cùng trợ lý AI có trích dẫn.
                  </p>

                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <BrightLink
                      href={primaryCta.href}
                      className="br-btn-primary br-focus inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-[15px] font-semibold"
                    >
                      <span>{primaryCta.label}</span>
                      <ArrowRightIcon className="br-arrow size-4" aria-hidden />
                    </BrightLink>
                    <BrightLink
                      href={secondaryCta.href}
                      className="br-btn-secondary br-focus inline-flex h-12 items-center justify-center rounded-full px-8 text-[15px] font-medium"
                    >
                      {secondaryCta.label}
                    </BrightLink>
                  </div>

                  <div
                    className="mx-auto mt-10 grid max-w-[780px] grid-cols-1 gap-5 pt-7 text-left sm:grid-cols-3"
                    style={{ borderTop: "1px solid var(--br-cobalt-border)" }}
                  >
                    <div className="flex items-start gap-2.5">
                      <KeyIcon className="mt-0.5 size-4 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
                      <div>
                        <p className="text-[13.5px] font-semibold" style={{ color: "var(--br-ink)" }}>
                          Đăng nhập linh hoạt
                        </p>
                        <p className="text-[12.5px]" style={{ color: "var(--br-ink-2)" }}>
                          Nội bộ, Google hoặc Mezon
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ChatBubbleLeftRightIcon className="mt-0.5 size-4 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
                      <div>
                        <p className="text-[13.5px] font-semibold" style={{ color: "var(--br-ink)" }}>
                          AI kèm trích dẫn
                        </p>
                        <p className="text-[12.5px]" style={{ color: "var(--br-ink-2)" }}>
                          Đối chiếu nhanh tài liệu gốc
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <UsersIcon className="mt-0.5 size-4 shrink-0" style={{ color: "var(--br-cobalt)" }} aria-hidden />
                      <div>
                        <p className="text-[13.5px] font-semibold" style={{ color: "var(--br-ink)" }}>
                          Nhóm học có kiểm soát
                        </p>
                        <p className="text-[12.5px]" style={{ color: "var(--br-ink-2)" }}>
                          Mã mời riêng và duyệt thành viên
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>
        </main>

        {/* PURE-WHITE FOOTER */}
        <footer style={{ backgroundColor: "var(--br-subtle)", borderTop: "1px solid var(--br-line)" }}>
          <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="flex flex-col gap-3.5 lg:col-span-5">
                <BrightLink
                  href={site.links.top}
                  onAnchorClick={handleAnchorClick}
                  className="br-focus flex w-fit items-center gap-2.5 rounded-full"
                >
                  <span
                    className="grid size-7 place-items-center rounded-[8px]"
                    style={{ backgroundColor: "var(--br-cobalt)", color: "#ffffff" }}
                  >
                    <AcademicCapIcon className="size-4" aria-hidden />
                  </span>
                  <span translate="no" className="br-display text-[18px] font-bold tracking-[-0.02em]" style={{ color: "var(--br-ink)" }}>
                    {site.name}
                  </span>
                </BrightLink>
                <p className="max-w-[42ch] text-[14px] leading-[1.6]" style={{ color: "var(--br-ink-2)" }}>
                  {site.tagline}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
                {site.footerGroups.map((group) => (
                  <div key={group.title} className="flex flex-col gap-3">
                    <h3 className="text-[13px] font-semibold" style={{ color: "var(--br-ink)" }}>
                      {group.title}
                    </h3>
                    <ul className="flex flex-col gap-2.5">
                      {group.links.map((item) => (
                        <li key={item.label}>
                          <BrightLink
                            href={item.href}
                            onAnchorClick={handleAnchorClick}
                            className="br-focus rounded-[4px] text-[14px] transition-opacity hover:opacity-70"
                            style={{ color: "var(--br-ink-2)" }}
                          >
                            {item.label}
                          </BrightLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="mt-10 flex flex-col gap-2 pt-6 text-[13px] sm:flex-row sm:items-center sm:justify-between"
              style={{ borderTop: "1px solid var(--br-line)", color: "var(--br-ink-3)" }}
            >
              <span>© 2026 {site.name} · {site.team}</span>
              <span>Nền tảng Học liệu Mở &amp; Nhóm học</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
