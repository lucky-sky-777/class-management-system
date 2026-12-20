import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Icons, SmartLink, UICard, UIInput } from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";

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

    const success = await login({ username, password });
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
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-app py-8">
      <UICard className="w-full max-w-[25rem] p-6 sm:p-8" padded={false}>
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 grid size-10 place-items-center rounded-ui-control bg-ink text-ui-title-3 text-canvas">
            C
          </div>
          <h1 className="text-ui-title-1 text-ink">Chào mừng trở lại</h1>
          <p className="mt-1 text-ui-callout text-ink-2">
            Đăng nhập để tiếp tục quản lý lớp học
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => handleOAuthLogin("google")}
            disabled={isLoading}
            className="w-full"
          >
            <GoogleIcon />
            <span>Google</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => handleOAuthLogin("mezon")}
            disabled={isLoading}
            className="w-full"
          >
            <MezonIcon />
            <span>Mezon</span>
          </Button>
        </div>

        <div className="relative my-5 flex items-center">
          <div className="flex-1 border-t border-hairline" />
          <span className="px-3 text-ui-subhead text-ink-2">Hoặc tiếp tục với</span>
          <div className="flex-1 border-t border-hairline" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text"
            >
              <Icons.Warning size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-username" className="text-ui-subhead text-ink-2">
              Tên đăng nhập
            </label>
            <UIInput
              id="login-username"
              type="text"
              placeholder="Nhập tên đăng nhập"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              icon={<Icons.User size={16} />}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-ui-subhead text-ink-2">
              Mật khẩu
            </label>
            <div className="lg-ui-input">
              <Icons.Lock size={16} />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="accent" size="ui" disabled={isLoading} className="mt-1 w-full">
            {isLoading ? "Đang xử lý..." : "Đăng nhập"}
          </Button>
        </form>

        <div className="mt-6 border-t border-hairline pt-4 text-center">
          <p className="text-ui-callout text-ink-2">
            Chưa có tài khoản?{" "}
            <SmartLink href="/register" className="font-medium text-accent-strong hover:underline">
              Đăng ký ngay
            </SmartLink>
          </p>
        </div>
      </UICard>
    </div>
  );
};
