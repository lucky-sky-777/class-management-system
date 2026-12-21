import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { Button, FormField, Input } from "@shared/components/ui";
import { AuthShell } from "../components/AuthShell";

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
    <AuthShell>
      <div className="w-full max-w-md rounded-xl border border-hairline bg-surface p-6 shadow-elev-1 sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Đăng nhập
          </h1>
          <p className="mt-1 text-sm text-ink-2">
            Chào mừng trở lại. Tiếp tục học tập và quản lý lớp học của bạn.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              size="md"
              onClick={() => handleOAuthLogin("google")}
              disabled={isLoading}
              leftIcon={<GoogleIcon />}
            >
              Google
            </Button>
            <Button
              variant="outline"
              size="md"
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
              <span className="bg-surface px-2.5 text-xs text-ink-3">
                Hoặc đăng nhập bằng tài khoản
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-xs text-danger-text"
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
                leftIcon={<Icons.User size={15} />}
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
                leftIcon={<Icons.Lock size={15} />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="cm-hit -mr-1 grid place-items-center rounded p-1 text-ink-3 hover:text-ink"
                  >
                    {showPassword ? <Icons.EyeOff size={15} /> : <Icons.Eye size={15} />}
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
            className="mt-1"
          >
            Đăng nhập
          </Button>
        </form>

        <div className="mt-6 border-t border-hairline pt-4 text-center">
          <p className="text-sm text-ink-2">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-medium text-accent-strong hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
};
