import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icons, GoogleIcon, MezonIcon } from "@shared/components/icons";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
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

  return (
    <div className="grid min-h-dvh lg:grid-cols-12">
      {/* Left brand panel (desktop) */}
      <aside className="hidden flex-col justify-between border-r border-border bg-surface p-10 lg:col-span-5 lg:flex xl:p-14">
        <div className="flex items-center gap-2.5 text-ink">
          <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-ink">
            <Icons.AcademicCap size={20} />
          </span>
          <span translate="no" className="text-base font-semibold tracking-tight">
            Class Management
          </span>
        </div>

        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl font-semibold tracking-tight text-ink">
              Không gian học tập & quản lý lớp gọn gàng hơn.
            </h2>
            <p className="text-sm leading-relaxed text-ink-2">
              Số hóa các hoạt động thường nhật của lớp học từ tài liệu, điểm danh, thi đua đến thu chi quỹ lớp trong một nền tảng thống nhất.
            </p>
          </div>

          <ul className="space-y-4">
            {AUTH_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-surface-subtle text-accent-text">
                    <Icon size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-2">
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="text-xs text-ink-3">© Class Management · J97CLUB</p>
      </aside>

      {/* Right form canvas */}
      <div className="flex flex-col items-center justify-center bg-canvas p-4 sm:p-8 lg:col-span-7">
        <div className="mb-6 flex items-center gap-2.5 text-ink lg:hidden">
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-ink">
            <Icons.AcademicCap size={18} />
          </span>
          <span translate="no" className="text-sm font-semibold tracking-tight">
            Class Management
          </span>
        </div>

        <Card as="div" className="w-full max-w-md overflow-hidden shadow-sm">
          <div className="px-6 pt-7 pb-4 sm:px-8">
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              Đăng nhập
            </h1>
            <p className="mt-1 text-sm text-ink-2">
              Chào mừng trở lại. Tiếp tục học tập và quản lý lớp học của bạn.
            </p>
          </div>

          <div className="space-y-4 px-6 sm:px-8">
            <div className="grid grid-cols-2 gap-3">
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

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-surface px-3 text-xs text-ink-3">
                  Hoặc bằng tài khoản
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 px-6 pt-2 pb-7 sm:px-8">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs text-danger-text"
              >
                <Icons.AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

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
                  wrapperClassName="h-10"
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
                  wrapperClassName="h-10"
                  leftIcon={<Icons.Lock size={16} />}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 hover:text-ink"
                    >
                      {showPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
                    </button>
                  }
                />
              )}
            </FormField>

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

            <div className="border-t border-border pt-4 text-center">
              <p className="text-sm text-ink-2">
                Chưa có tài khoản?{" "}
                <Link
                  to="/register"
                  className="font-medium text-accent-text hover:underline"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
