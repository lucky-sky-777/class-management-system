import { forwardRef, useRef, type AnchorHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import {
  AccordionShowcase,
  Aurora,
  Button,
  CardRail,
  Container,
  DeviceStage,
  DockNav,
  FaqList,
  FeatureItem,
  FloatingDevice,
  Haze,
  Icons,
  LinkAdapterProvider,
  Marquee,
  PhoneFrame,
  RailCard,
  RailControls,
  Reveal,
  ScrollManager,
  ScrollStory,
  Section,
  SectionHeader,
  SmartLink,
  SmoothScroll,
  StackCards,
  Stat,
  TextReveal,
  TrustItem,
  WindowFrame,
  useCardRail,
  usePageMeta,
  type FaqItem,
  type ShowcaseItem,
  type StoryStep,
} from "@/components/lg";
import { site } from "@/content/site";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { useUIStore } from "@app/store";
import {
  DesktopAIScreen,
  DesktopGroupScreen,
  DesktopLibraryScreen,
  HeroPhoneScreen,
  RailAIVisual,
  RailCommandVisual,
  RailCommunityVisual,
  RailFolderVisual,
  RailGroupJoinVisual,
  RailSearchVisual,
  RailViewerVisual,
  StackAIVisual,
  StackCommunityVisual,
  StackLibraryVisual,
  StoryAIScreen,
  StoryGroupScreen,
  StorySearchScreen,
} from "../components/ProductScreens";

type RouterLinkAdapterProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

const RouterLinkAdapter = forwardRef<HTMLAnchorElement, RouterLinkAdapterProps>(
  function RouterLinkAdapter({ href, ...rest }, ref) {
    return <Link ref={ref} to={href} {...rest} />;
  },
);

const CAPABILITY_MARQUEE = [
  "Kho học liệu mở",
  "Tìm kiếm theo đoạn văn",
  "Trợ lý AI có trích dẫn",
  "Nhóm học bằng mã mời",
  "Phân quyền thành viên",
  "Xem trước toàn màn hình",
  "Bảng lệnh nhanh Ctrl K",
  "Đăng nhập Google & Mezon",
  "Giao diện Sáng & Tối",
];

const STORY_STEPS: StoryStep[] = [
  {
    id: "search",
    title: "Tìm đúng đoạn kiến thức trong vài giây.",
    body: "Thay vì lật từng tệp PDF rời rạc, hãy nhập khái niệm bạn cần. Hệ thống lọc theo định dạng PDF, Word, Slide, Excel và hiển thị ngay đoạn nội dung khớp.",
    summary: "Lọc theo định dạng và xem ngay đoạn nội dung khớp từ khóa.",
    backdrop: "cool",
    device: (
      <PhoneFrame statusBar screen="light">
        <StorySearchScreen />
      </PhoneFrame>
    ),
  },
  {
    id: "ai",
    title: "Hỏi trực tiếp cùng trợ lý AI có nguồn.",
    body: "Chuyển đổi linh hoạt giữa ba ngữ cảnh: toàn hệ thống, nhóm học hoặc từng tài liệu đang mở. Mỗi câu trả lời đều kèm liên kết nguồn để bạn tự kiểm chứng.",
    summary: "Hỏi đáp theo 3 ngữ cảnh với trích dẫn nguồn rõ ràng.",
    backdrop: "lilac",
    device: (
      <PhoneFrame statusBar screen="light">
        <StoryAIScreen />
      </PhoneFrame>
    ),
  },
  {
    id: "group",
    title: "Gom tài liệu lớp vào một nhóm gọn gàng.",
    body: "Tạo nhóm học mới, chia sẻ mã mời, duyệt thành viên và phân quyền quản trị ngay trong một giao diện. Mọi thư mục bài giảng và đề ôn tập luôn ngăn nắp.",
    summary: "Mã mời nhanh, duyệt thành viên và phân loại thư mục rõ ràng.",
    backdrop: "mint",
    device: (
      <PhoneFrame statusBar screen="light">
        <StoryGroupScreen />
      </PhoneFrame>
    ),
  },
];

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "library",
    title: "Kho học liệu mở có cấu trúc",
    body: "Duyệt tài liệu nổi bật dạng thẻ hoặc tra cứu danh sách chi tiết dạng bảng. Số lượt tải, tác giả và định dạng hiển thị rõ ràng.",
    bullets: [
      "Hỗ trợ đầy đủ PDF, Word, Slide và Excel",
      "Lưu lịch sử tìm kiếm để tra cứu lại nhanh",
      "Đánh dấu tài liệu yêu thích dùng lại khi ôn thi",
    ],
    media: (
      <DeviceStage fit="bleed" size="panel" backdrop="cool" rounded>
        <WindowFrame url="iclass.edu.vn/hoc-lieu">
          <DesktopLibraryScreen />
        </WindowFrame>
      </DeviceStage>
    ),
  },
  {
    id: "assistant",
    title: "Trợ lý AI bám sát tài liệu thật",
    body: "Đặt câu hỏi ngay cạnh trình xem tài liệu mà không cần chuyển tab. Kết quả trả về bám sát ngữ cảnh bạn chọn và dẫn về đúng tệp nguồn.",
    bullets: [
      "Chế độ Toàn hệ thống cho câu hỏi tổng quan",
      "Chế độ Nhóm học giới hạn trong thư mục lớp",
      "Chế độ Từng tài liệu khi cần đọc sâu một tệp",
    ],
    media: (
      <DeviceStage fit="bleed" size="panel" backdrop="lilac" rounded>
        <WindowFrame url="iclass.edu.vn/documents/3nf">
          <DesktopAIScreen />
        </WindowFrame>
      </DeviceStage>
    ),
  },
  {
    id: "groups",
    title: "Điều phối nhóm học minh bạch",
    body: "Mỗi nhóm học sở hữu mã mời riêng, cây thư mục tài liệu độc lập và danh sách thành viên rõ vai trò giữa chủ nhóm, quản trị và thành viên.",
    bullets: [
      "Tham gia nhóm tức thì bằng mã mời ngắn gọn",
      "Xét duyệt yêu cầu tham gia trước khi vào lớp",
      "Phân quyền tải lên, quản lý thư mục và thành viên",
    ],
    media: (
      <DeviceStage fit="bleed" size="panel" backdrop="mint" rounded>
        <WindowFrame url="iclass.edu.vn/class/ktpm/members">
          <DesktopGroupScreen />
        </WindowFrame>
      </DeviceStage>
    ),
  },
];

const FAQ_ITEMS: FaqItem[] = [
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
    a: "Sau khi đăng nhập, mở mục Nhóm học hoặc nhấn phím Ctrl K để chọn Tạo nhóm học mới. Hệ thống sẽ tạo mã mời riêng để bạn gửi cho bạn học nhập mã và chờ chủ nhóm duyệt.",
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

const ONBOARDING_STEPS = [
  {
    num: "01",
    title: "Đăng nhập trong một chạm",
    body: "Sử dụng tài khoản Google, Mezon hoặc đăng ký tài khoản iClass và chọn ngành học để nhận gợi ý sát nhu cầu.",
  },
  {
    num: "02",
    title: "Tạo hoặc tham gia nhóm",
    body: "Lập nhóm học mới cho môn đang học, hoặc nhập mã mời từ lớp trưởng để truy cập ngay kho thư mục chung.",
  },
  {
    num: "03",
    title: "Tra cứu và hỏi đáp AI",
    body: "Tìm nhanh theo nội dung, lưu tài liệu quan trọng và mở trợ lý AI ngay bên cạnh tệp đang đọc.",
  },
];

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <span className="grid size-7 place-items-center rounded-chip bg-accent-fill text-accent-ink">
        <Icons.AcademicCap size={16} />
      </span>
      <span translate="no" className="text-body font-medium text-ink">
        {site.name}
      </span>
    </span>
  );
}

function BrandIconOnly() {
  return (
    <span className="grid size-7 place-items-center rounded-chip bg-accent-fill text-accent-ink">
      <Icons.AcademicCap size={16} />
    </span>
  );
}

export function LandingPage() {
  usePageMeta(site.meta);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  const heroRef = useRef<HTMLElement>(null);
  const rail = useCardRail();
  const isDark = theme === "dark";

  const primaryCta = isAuthenticated
    ? { label: "Vào không gian học", href: site.links.app }
    : { label: "Bắt đầu miễn phí", href: site.links.register };

  const secondaryCta = isAuthenticated
    ? { label: "Nhóm học của tôi", href: site.links.groups }
    : { label: "Đăng nhập", href: site.links.login };

  return (
    <LinkAdapterProvider component={RouterLinkAdapter}>
      <SmoothScroll>
        <ScrollManager />
        <div className="lg-root flow-root bg-canvas text-ink">
          <DockNav
            logo={<BrandMark />}
            mark={<BrandIconOnly />}
            items={[...site.nav]}
            cta={primaryCta}
            ctaShort={{ label: isAuthenticated ? "Vào app" : "Bắt đầu", href: primaryCta.href }}
            secondary={secondaryCta}
            homeHref={site.links.top}
          />

          <main>
            {/* 1. HERO */}
            <section ref={heroRef} id="top" className="lg-hero bg-canvas">
              <Aurora />
              <Container size="wide" className="lg-hero__inner flex-1">
                <div className="lg-hero__top">
                  <h1 className="lg-hero-in max-w-heading text-hero text-ink">
                    <span className="block">Học liệu mở.</span>
                    <span className="block text-ink-2">Nhóm học gọn.</span>
                  </h1>
                </div>

                <div className="lg-hero__device">
                  <FloatingDevice scrollTarget={heroRef}>
                    <PhoneFrame
                      statusBar
                      glare
                      screen={isDark ? "dark" : "light"}
                      className="lg-phone--float"
                    >
                      <HeroPhoneScreen />
                    </PhoneFrame>
                  </FloatingDevice>
                </div>

                <div className="lg-hero__bottom flex max-w-xl flex-col gap-6 pt-8">
                  <p className="lg-hero-in text-lead text-ink-2">
                    Tìm đúng đoạn tài liệu trong kho học liệu chung, hỏi đáp trực tiếp cùng trợ lý AI có trích dẫn nguồn và giữ mọi nhóm học trong một không gian thống nhất.
                  </p>
                  <div className="lg-hero-in flex flex-col gap-3 sm:flex-row">
                    <Button asChild variant="primary" size="lg">
                      <SmartLink href={primaryCta.href}>{primaryCta.label}</SmartLink>
                    </Button>
                    <Button asChild variant="secondary" size="lg">
                      <SmartLink href={secondaryCta.href}>{secondaryCta.label}</SmartLink>
                    </Button>
                  </div>
                  <p className="lg-hero-in text-caption text-ink-2">
                    Hỗ trợ PDF, Word, Slide, Excel · Đăng nhập Google &amp; Mezon · Sẵn sàng trên di động
                  </p>
                </div>
              </Container>
            </section>

            {/* 2. CAPABILITY MARQUEE */}
            <Section tone="light" spacing="sm">
              <h2 className="sr-only">Năng lực cốt lõi của iClass</h2>
              <Container size="content" className="mb-6">
                <p className="text-center text-caption text-ink-2">
                  Được thiết kế quanh quy trình học tập thực tế của sinh viên và nhóm đồ án
                </p>
              </Container>
              <Marquee duration={46} gap="3.5rem" aria-label="Các khả năng chính của iClass">
                {CAPABILITY_MARQUEE.map((label) => (
                  <span
                    key={label}
                    className="shrink-0 whitespace-nowrap text-small font-medium text-ink-3"
                  >
                    {label}
                  </span>
                ))}
              </Marquee>
            </Section>

            {/* 3. STATEMENT (TextReveal) */}
            <Section tone="subtle" spacing="md">
              <Container size="text">
                <TextReveal
                  as="h2"
                  text="Mỗi mùa thi, tài liệu nằm rải rác khắp nhóm chat và ổ đĩa cá nhân. iClass gom toàn bộ học liệu, thư mục lớp và trợ lý AI về đúng một nơi rõ ràng."
                />
              </Container>
            </Section>

            {/* 4. CARD RAIL (required) */}
            <Section id="tinh-nang" tone="light" spacing="md">
              <Container>
                <SectionHeader
                  eyebrow="Khám phá iClass"
                  title="Một không gian học tập."
                  titleMuted="Đủ mọi công cụ bạn dùng mỗi ngày."
                  actions={<RailControls rail={rail} label="tính năng" />}
                />
              </Container>

              <CardRail rail={rail} label="Các tính năng nổi bật của iClass">
                <RailCard
                  tone="sky"
                  title="Tìm kiếm theo nội dung"
                  body="Lọc theo định dạng tệp và đọc trước đoạn văn khớp từ khóa ngay trong danh sách kết quả."
                  media={<RailSearchVisual />}
                />
                <RailCard
                  tone="mist"
                  title="Trợ lý AI có trích dẫn"
                  body="Hỏi đáp theo toàn hệ thống, nhóm học hoặc một tệp đang mở, luôn dẫn nguồn rõ ràng."
                  media={<RailAIVisual />}
                />
                <RailCard
                  tone="sand"
                  title="Thư mục nhóm ngăn nắp"
                  body="Phân loại bài giảng, đề giữa kỳ và bài lab rõ ràng để mọi thành viên dễ tra cứu."
                  media={<RailFolderVisual />}
                />
                <RailCard
                  tone="slate"
                  title="Mã mời & phân quyền"
                  body="Tham gia bằng mã mời, duyệt yêu cầu và phân vai quản trị cho từng thành viên."
                  media={<RailGroupJoinVisual />}
                />
                <RailCard
                  tone="ink"
                  title="Xem trước liền mạch"
                  body="Mở tài liệu toàn màn hình, tải về máy hoặc lưu vào mục Yêu thích chỉ bằng một chạm."
                  media={<RailViewerVisual />}
                />
                <RailCard
                  tone="clay"
                  title="Cộng đồng cùng ngành"
                  body="Kết nối bạn học cùng trường, theo dõi học liệu mới và quản lý mạng lưới bạn chung."
                  media={<RailCommunityVisual />}
                />
                <RailCard
                  tone="sky"
                  title="Bảng lệnh nhanh Ctrl K"
                  body="Di chuyển giữa học liệu, nhóm học, hồ sơ và đổi giao diện Sáng/Tối không rời bàn phím."
                  media={<RailCommandVisual />}
                />
              </CardRail>
            </Section>

            {/* 5. SHOWPIECE 1: ScrollStory (pinned #1) */}
            <Section id="quy-trinh" tone="subtle" spacing="md">
              <Container>
                <SectionHeader
                  eyebrow="Quy trình học tập"
                  title="Từ tìm kiếm đến hiểu bài."
                  titleMuted="Chỉ trong ba bước liền mạch."
                />
                <ScrollStory numbered steps={STORY_STEPS} />
              </Container>
            </Section>

            {/* 6. FEATURE GRID */}
            <Section tone="light" spacing="md">
              <Container>
                <SectionHeader
                  eyebrow="Chi tiết tính năng"
                  title="Rõ ràng từ đầu đến cuối."
                  titleMuted="Không còn thao tác thừa khi học nhóm."
                />
                <Reveal
                  stagger
                  className="grid grid-cols-1 gap-x-grid gap-y-12 md:grid-cols-2 lg:grid-cols-3"
                >
                  <FeatureItem icon={<Icons.Search />} title="Lọc đa định dạng">
                    Thu hẹp kết quả theo PDF, Word, Slide hoặc Excel và quản lý lịch sử tìm kiếm cá nhân ngay trên trang chủ.
                  </FeatureItem>
                  <FeatureItem icon={<Icons.Assistant />} title="Hội thoại lưu theo ngữ cảnh">
                    Mỗi cuộc trò chuyện với trợ lý AI gắn đúng tài liệu hoặc nhóm học và có thể xóa lịch sử bất kỳ lúc nào.
                  </FeatureItem>
                  <FeatureItem icon={<Icons.FolderOpen />} title="Quản lý thư mục linh hoạt">
                    Tạo thư mục mới, đổi tên tệp, tải lên học liệu và chuyển đổi nhanh giữa chế độ lưới và danh sách.
                  </FeatureItem>
                  <FeatureItem icon={<Icons.Heart />} title="Tài liệu đã lưu">
                    Đánh dấu những tài liệu quan trọng để ôn tập lại nhanh trong mục Đã lưu mà không cần tìm kiếm từ đầu.
                  </FeatureItem>
                  <FeatureItem icon={<Icons.Shield />} title="Kiểm soát truy cập nhóm">
                    Chủ nhóm duyệt yêu cầu tham gia, cấp quyền quản trị viên và quản lý danh sách thành viên rõ ràng.
                  </FeatureItem>
                  <FeatureItem icon={<Icons.Moon />} title="Giao diện Sáng & Tối">
                    Tự động theo hệ thống hoặc chuyển nhanh trong thanh công cụ, giữ độ tương phản dễ đọc khi học khuya.
                  </FeatureItem>
                </Reveal>
              </Container>
            </Section>

            {/* 7. SHOWPIECE 2: StackCards (pinned #2, separated from ScrollStory) */}
            <Section tone="subtle" spacing="md">
              <Container>
                <SectionHeader
                  eyebrow="Ba trụ cột của iClass"
                  title="Mỗi phần giải quyết một vấn đề."
                  titleMuted="Kết nối chặt chẽ trong cùng ứng dụng."
                />
                <StackCards>
                  <article className="grid min-h-96 grid-cols-1 gap-8 border border-hairline bg-surface p-card lg:grid-cols-12 lg:items-center">
                    <div className="flex flex-col gap-4 lg:col-span-6">
                      <span className="text-label text-ink-2">Kho học liệu mở</span>
                      <h3 className="text-h1 text-ink">Tìm theo ý nghĩa, không chỉ tên tệp.</h3>
                      <p className="max-w-measure text-lead text-ink-2">
                        Xem trước đoạn trích khớp câu hỏi, định dạng và số lượt tải để chọn đúng tài liệu ngay từ danh sách đầu tiên.
                      </p>
                    </div>
                    <div className="lg:col-span-6">
                      <StackLibraryVisual />
                    </div>
                  </article>

                  <article className="lg-tone lg-tone--slate grid min-h-96 grid-cols-1 gap-8 p-card lg:grid-cols-12 lg:items-center">
                    <div className="flex flex-col gap-4 lg:col-span-6">
                      <span className="text-label text-ink-2">Trợ lý học tập AI</span>
                      <h3 className="text-h1 text-ink">Hỏi đúng phạm vi bạn cần.</h3>
                      <p className="max-w-measure text-lead text-ink-2">
                        Tùy chọn hỏi đáp trên toàn hệ thống, trong nhóm học của lớp hoặc chỉ tập trung vào tệp tài liệu đang mở.
                      </p>
                    </div>
                    <div className="lg:col-span-6">
                      <StackAIVisual />
                    </div>
                  </article>

                  <article className="lg-tone lg-tone--ink grid min-h-96 grid-cols-1 gap-8 p-card lg:grid-cols-12 lg:items-center">
                    <div className="flex flex-col gap-4 lg:col-span-6">
                      <span className="text-label text-ink-2">Cộng đồng học tập</span>
                      <h3 className="text-h1 text-ink">Kết nối đúng người cùng chuyên ngành.</h3>
                      <p className="max-w-measure text-lead text-ink-2">
                        Gợi ý bạn học theo trường, ngành và sở thích giúp bạn nhanh chóng tìm thấy nhóm học và nguồn tài liệu phù hợp.
                      </p>
                    </div>
                    <div className="lg:col-span-6">
                      <StackCommunityVisual />
                    </div>
                  </article>
                </StackCards>
              </Container>
            </Section>

            {/* 8. DESKTOP SHOWCASE: AccordionShowcase */}
            <Section id="tro-ly-ai" tone="light" spacing="md">
              <Container>
                <SectionHeader
                  eyebrow="Trải nghiệm trên máy tính"
                  title="Tập trung cho những buổi học dài."
                  titleMuted="Mọi công cụ đặt vừa tầm tay."
                />
                <AccordionShowcase autoAdvance={8000} items={SHOWCASE_ITEMS} />
              </Container>
            </Section>

            {/* 9. DARK INSET SHOWCASE: Factual numbers + 3 steps */}
            <Section tone="dark" inset spacing="md" className="isolate">
              <Haze />
              <Container className="relative">
                <SectionHeader
                  eyebrow="Tổng quan hệ thống"
                  title="Gọn nhẹ khi bắt đầu."
                  titleMuted="Đầy đủ cho cả một học kỳ."
                />

                <div className="grid grid-cols-1 gap-grid sm:grid-cols-2 lg:grid-cols-4">
                  <Stat value={4} label="Định dạng học liệu hỗ trợ (PDF, Word, Slide, Excel)" />
                  <Stat value={3} label="Ngữ cảnh trò chuyện cùng trợ lý AI" />
                  <Stat value={3} label="Phương thức đăng nhập (Nội bộ, Google, Mezon)" />
                  <Stat value={1} label="Bảng lệnh nhanh Ctrl K cho toàn hệ thống" />
                </div>

                <div className="mt-16 grid grid-cols-1 gap-grid md:grid-cols-3">
                  {ONBOARDING_STEPS.map((step) => (
                    <div
                      key={step.num}
                      className="flex flex-col gap-3 border-t border-ink pt-6"
                    >
                      <span className="text-label tabular-nums text-ink-3">
                        {step.num}
                      </span>
                      <h3 className="text-h3 text-ink">{step.title}</h3>
                      <p className="text-body text-ink-2">{step.body}</p>
                    </div>
                  ))}
                </div>
              </Container>
            </Section>

            {/* 10. FAQ */}
            <Section id="hoi-dap" tone="subtle" spacing="md">
              <Container>
                <div className="grid grid-cols-1 gap-grid lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <SectionHeader
                      eyebrow="Hỏi đáp"
                      title="Câu hỏi thường gặp."
                      titleMuted="Những điều cần biết trước khi dùng."
                      flush
                    />
                  </div>
                  <div className="lg:col-span-8">
                    <FaqList items={FAQ_ITEMS} />
                  </div>
                </div>
              </Container>
            </Section>

            {/* 11. FINAL CTA */}
            <Section tone="light" spacing="lg" data-lg-hide-sticky>
              <Container size="text">
                <SectionHeader
                  align="center"
                  size="display"
                  title="Sẵn sàng cho học kỳ mới."
                  titleMuted="Bắt đầu cùng iClass hôm nay."
                  flush
                />

                <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button asChild variant="primary" size="lg">
                    <SmartLink href={primaryCta.href}>{primaryCta.label}</SmartLink>
                  </Button>
                  <Button asChild variant="secondary" size="lg">
                    <SmartLink href={secondaryCta.href}>{secondaryCta.label}</SmartLink>
                  </Button>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-6 border-t border-hairline pt-8 sm:grid-cols-3">
                  <TrustItem
                    icon={<Icons.Key />}
                    title="Đăng nhập linh hoạt"
                    detail="Tài khoản nội bộ, Google hoặc Mezon"
                  />
                  <TrustItem
                    icon={<Icons.Assistant />}
                    title="AI kèm trích dẫn"
                    detail="Đối chiếu nhanh tài liệu gốc"
                  />
                  <TrustItem
                    icon={<Icons.Users />}
                    title="Nhóm học có kiểm soát"
                    detail="Mã mời riêng và duyệt thành viên"
                  />
                </div>
              </Container>
            </Section>
          </main>

          <footer
            className="border-t border-hairline bg-canvas py-section-sm"
            data-lg-hide-sticky
          >
            <Container>
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                <div className="flex flex-col gap-5 lg:col-span-5">
                  <SmartLink href={site.links.top} className="w-fit rounded-chip">
                    <BrandMark />
                  </SmartLink>
                  <p className="max-w-measure text-small text-ink-2">
                    {site.tagline}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={toggleTheme}
                      aria-label={
                        isDark
                          ? "Chuyển sang giao diện sáng"
                          : "Chuyển sang giao diện tối"
                      }
                      className="lg-press inline-flex h-10 items-center gap-2 rounded-pill px-4 text-small text-ink ring-1 ring-inset ring-hairline-strong transition-colors duration-fast hover:bg-surface-2"
                    >
                      {isDark ? <Icons.Sun size={16} /> : <Icons.Moon size={16} />}
                      <span>{isDark ? "Giao diện sáng" : "Giao diện tối"}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
                  {site.footerGroups.map((group) => (
                    <div key={group.title} className="flex flex-col gap-3">
                      <h3 className="text-label text-ink">{group.title}</h3>
                      <ul className="flex flex-col gap-2.5">
                        {group.links.map((item) => (
                          <li key={item.label}>
                            <SmartLink
                              href={item.href}
                              className="text-small text-ink-2 transition-colors duration-fast hover:text-ink"
                            >
                              {item.label}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-12 flex flex-col gap-2 border-t border-hairline pt-6 text-caption text-ink-2 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  © 2026 {site.name} · {site.team}
                </span>
                <span>Nền tảng Học liệu Mở &amp; Nhóm học</span>
              </div>
            </Container>
          </footer>
        </div>
      </SmoothScroll>
    </LinkAdapterProvider>
  );
}
