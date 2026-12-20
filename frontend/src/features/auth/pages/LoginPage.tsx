import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icons, UICard } from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { Button, FormField, Input } from "@shared/components/ui";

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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas-subtle p-4 sm:p-6">
      <UICard
        as="div"
        padded={false}
        className="w-full max-w-md rounded-ui-window shadow-elev-2"
      >
        <div className="flex flex-col items-center px-6 pt-8 pb-5 text-center sm:px-8">
          <Icons.AcademicCap size={28} className="mb-3 text-ink" />
          <p translate="no" className="text-ui-subhead text-ink-2">
            Class Management
          </p>
          <h1 className="mt-2 text-ui-title-1 text-ink">Chào mừng trở lại</h1>
          <p className="mt-1 text-ui-callout text-ink-2">
            Đăng nhập để tiếp tục học tập và quản lý lớp học.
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
              <div className="w-full border-t border-hairline" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-surface px-3 text-ui-caption text-ink-2">
                Hoặc đăng nhập bằng tài khoản
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pt-3 pb-8 sm:px-8">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-caption text-danger-text"
            >
              <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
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
                    className="lg-hit -mr-1 grid place-items-center rounded-ui-control p-1 text-ink-2 hover:text-ink"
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
            className="mt-2"
          >
            Đăng nhập
          </Button>

          <div className="border-t border-hairline pt-4 text-center">
            <p className="text-ui-callout text-ink-2">
              Chưa có tài khoản?{" "}
              <Link
                to="/register"
                className="font-medium text-accent-strong hover:underline"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </form>
      </UICard>
    </div>
  );
};
