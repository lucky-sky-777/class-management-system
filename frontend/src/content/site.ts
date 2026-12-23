import { paths } from "@app/router/paths";

export const site = {
  name: "iClass",
  tagline: "Không gian học liệu mở, nhóm học và trợ lý AI dành cho sinh viên.",
  team: "J97CLUB",
  meta: {
    title: "iClass — Không gian học liệu mở và nhóm học",
    description:
      "Tìm kiếm tài liệu theo nội dung, hỏi đáp trực tiếp cùng trợ lý AI có trích dẫn nguồn, quản lý nhóm học gọn gàng và kết nối cộng đồng sinh viên cùng chuyên ngành.",
  },
  links: {
    landing: paths.landing,
    app: paths.home,
    login: paths.login,
    register: paths.register,
    classes: paths.classes,
    favorites: paths.favorites,
    friends: paths.friends,
    profile: paths.profile,
    top: "#top",
    features: "#tinh-nang",
    workflow: "#quy-trinh",
    ai: "#tro-ly-ai",
    faq: "#hoi-dap",
  },
  nav: [
    { label: "Tính năng", href: "#tinh-nang" },
    { label: "Quy trình", href: "#quy-trinh" },
    { label: "Trợ lý AI", href: "#tro-ly-ai" },
    { label: "Hỏi đáp", href: "#hoi-dap" },
  ],
  footerGroups: [
    {
      title: "Khám phá",
      links: [
        { label: "Tính năng nổi bật", href: "#tinh-nang" },
        { label: "Quy trình học tập", href: "#quy-trinh" },
        { label: "Trợ lý AI", href: "#tro-ly-ai" },
        { label: "Câu hỏi thường gặp", href: "#hoi-dap" },
      ],
    },
    {
      title: "Ứng dụng",
      links: [
        { label: "Tài liệu", href: paths.documents },
        { label: "Nhóm học", href: paths.classes },
        { label: "Tài liệu đã lưu", href: paths.favorites },
        { label: "Cộng đồng", href: paths.friends },
      ],
    },
    {
      title: "Tài khoản",
      links: [
        { label: "Đăng nhập", href: paths.login },
        { label: "Tạo tài khoản", href: paths.register },
        { label: "Hồ sơ cá nhân", href: paths.profile },
      ],
    },
  ],
} as const;
