import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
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
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-ui-large-title text-ink">Đăng nhập</h1>
          <p className="text-ui-body text-ink-2">
            Truy cập không gian lớp học và kho học liệu của bạn.
          </p>
        </div>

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

        <div className="relative py-0.5">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-hairline" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-canvas px-3 text-ui-caption text-ink-2">
              Hoặc dùng tài khoản hệ thống
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-ui-control border border-danger/25 bg-danger/8 px-3 py-2.5 text-ui-caption text-danger-text"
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
                    className="ws-icon-btn lg-hit -mr-1.5"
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
            className="mt-1"
          >
            Đăng nhập
          </Button>
        </form>

        <p className="border-t border-hairline pt-5 text-center text-ui-callout text-ink-2">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-medium text-accent-strong hover:underline"
          >
            Đăng ký tài khoản mới
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
