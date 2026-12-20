import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { User, Lock, Eye, EyeOff, GraduationCap, AlertCircle } from "lucide-react";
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
    <div className="min-h-screen min-h-dvh bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px] rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] animate-fade-up">
        <div className="flex flex-col items-center px-6 sm:px-8 pt-8 pb-5 text-center">
          <div
            className="w-11 h-11 rounded-xl bg-[var(--primary-solid)] flex items-center justify-center text-white mb-4 shadow-[var(--shadow-sm)]"
            aria-hidden="true"
          >
            <GraduationCap size={24} strokeWidth={2.2} />
          </div>
          <p
            translate="no"
            className="text-xs font-semibold text-[var(--primary)] tracking-wide mb-1.5"
          >
            Class Management
          </p>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Chào mừng trở lại
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1.5">
            Đăng nhập để tiếp tục học tập và quản lý lớp học
          </p>
        </div>

        <div className="px-6 sm:px-8 space-y-4">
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
              <div className="w-full border-t border-[var(--rule)]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-3)] font-medium">
                Hoặc đăng nhập bằng tài khoản
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 sm:px-8 pb-8 pt-3 space-y-4">
          {error && (
            <div role="alert" className="alert alert-danger">
              <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-xs font-medium">{error}</span>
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
                leftIcon={<User size={16} />}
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
                leftIcon={<Lock size={16} />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="p-1 -mr-1 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    {showPassword ? (
                      <EyeOff size={16} aria-hidden="true" />
                    ) : (
                      <Eye size={16} aria-hidden="true" />
                    )}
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

          <div className="text-center pt-4 border-t border-[var(--rule)]">
            <p className="text-sm text-[var(--ink-2)]">
              Chưa có tài khoản?{" "}
              <Link
                to="/register"
                className="text-[var(--primary)] font-semibold hover:underline"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
