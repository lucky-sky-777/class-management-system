import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icons, GoogleIcon, MezonIcon } from "@shared/components/icons";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useUIStore } from "@app/store";
import { Button, Card, FormField, Input } from "@shared/components/ui";

const AUTH_HIGHLIGHTS = [
  {
    icon: Icons.Folder,
    title: "Kho học liệu tập trung",
    desc: "Phân loại thư mục rõ ràng, tìm kiếm nhanh và hỏi đáp trực tiếp cùng trợ lý AI.",
  },
  {
    icon: Icons.Users,
    title: "Vận hành lớp học đồng bộ",
    desc: "Điểm danh, sơ đồ chỗ ngồi, duyệt đơn nghỉ phép và phân quyền chi tiết.",
  },
  {
    icon: Icons.Wallet,
    title: "Minh bạch quỹ & thi đua",
    desc: "Quản lý thu chi kèm mã QR, theo dõi điểm rèn luyện và bảng xếp hạng tổ.",
  },
];

export const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error } = useAuthInternal();
  const { refetch } = useFetchCurrentUser();
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    const success = await login({ username: username.trim(), password });
    if (success) {
      await refetch();
      navigate("/");
    }
  };

  const handleOAuthLogin = (provider: "google" | "mezon") => {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = `${BASE_URL}/auth/${provider}/signin`;
    document.body.appendChild(form);
    form.submit();
    form.remove();
  };

  const isDark = theme === "dark";

  return (
    <div
      data-density="product"
      className="lg-root flex min-h-dvh flex-col bg-canvas-subtle text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
    >
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden flex-col justify-between border-r border-hairline bg-canvas p-10 lg:flex xl:p-14">
        <div className="flex items-center gap-2.5">
          <Icons.AcademicCap size={22} className="text-accent-strong" />
          <span translate="no" className="text-ui-title-2 text-ink">
            Class Management
          </span>
        </div>

        <div className="my-auto max-w-md space-y-8 py-12">
          <div className="space-y-3">
            <h2 className="text-ui-large-title leading-tight text-ink">
              Chuẩn hóa lớp học số.{" "}
              <span className="text-ink-2">
                Quản lý tài liệu, điểm danh và quỹ lớp tập trung.
              </span>
            </h2>
            <p className="text-ui-body leading-relaxed text-ink-2">
              Không gian làm việc thống nhất cho giảng viên, ban cán sự và thành viên trong lớp học.
            </p>
          </div>

          <ul className="space-y-4">
            {AUTH_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <Icon
                    size={20}
                    className="mt-0.5 shrink-0 text-ink-2"
                  />
                  <div>
                    <div className="text-ui-headline text-ink">{item.title}</div>
                    <div className="mt-0.5 text-ui-callout leading-relaxed text-ink-2">
                      {item.desc}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="text-ui-subhead text-ink-3">
          Hệ thống Quản lý Lớp học Class Management · J97CLUB
        </div>
      </aside>

      {/* Right Auth Column */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="absolute top-4 right-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
            }
            className="lg-press lg-hit inline-flex size-8 cursor-pointer items-center justify-center rounded-pill text-ink-2 transition-colors duration-fast hover:bg-ink/[0.06] hover:text-ink"
          >
            {isDark ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
          </button>
        </div>

        <div className="w-full max-w-[400px]">
          <Card className="rounded-ui-window p-6 sm:p-8">
            <header className="mb-6 text-center lg:text-left">
              <div className="mb-3 inline-flex items-center gap-2 lg:hidden">
                <Icons.AcademicCap size={22} className="text-accent-strong" />
                <span translate="no" className="text-ui-title-2 text-ink">
                  Class Management
                </span>
              </div>
              <h1 className="text-ui-title-1 text-ink">Đăng nhập hệ thống</h1>
              <p className="mt-1 text-ui-callout text-ink-2">
                Truy cập không gian quản lý lớp học{" "}
                <span className="font-medium text-ink" translate="no">
                  Class Management
                </span>
              </p>
            </header>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleOAuthLogin("google")}
                  disabled={isLoading}
                  leftIcon={<GoogleIcon />}
                >
                  Google
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleOAuthLogin("mezon")}
                  disabled={isLoading}
                  leftIcon={<MezonIcon />}
                >
                  Mezon
                </Button>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-hairline" />
                <span className="shrink-0 text-ui-subhead text-ink-2">
                  hoặc dùng tài khoản
                </span>
                <div className="h-px flex-1 bg-hairline" />
              </div>

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-ui-control bg-danger/[0.12] p-3 text-ui-callout text-danger-text"
                >
                  <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1 leading-snug">
                    <span className="block font-medium">
                      Đăng nhập không thành công
                    </span>
                    <span className="mt-0.5 block">{error}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Tên đăng nhập" required>
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      type="text"
                      name="username"
                      autoComplete="username"
                      spellCheck={false}
                      placeholder="Nhập tên đăng nhập…"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      leftIcon={<Icons.User size={16} />}
                    />
                  )}
                </FormField>

                <FormField label="Mật khẩu" required>
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Nhập mật khẩu…"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      leftIcon={<Icons.Lock size={16} />}
                      rightElement={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          className="lg-press inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
                        >
                          {showPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
                        </button>
                      }
                    />
                  )}
                </FormField>

                <div className="pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isLoading}
                    loadingText="Đang đăng nhập…"
                  >
                    Đăng nhập
                  </Button>
                </div>
              </form>

              <div className="border-t border-hairline pt-4 text-center text-ui-callout text-ink-2">
                Chưa có tài khoản?{" "}
                <Link
                  to="/register"
                  className="font-medium text-accent-strong hover:underline"
                >
                  Đăng ký ngay
                </Link>
              </div>
            </div>
          </Card>

          <footer className="mt-6 text-center text-ui-subhead text-ink-3 lg:hidden">
            Hệ thống Quản lý Lớp học Class Management
          </footer>
        </div>
      </main>
    </div>
  );
};
