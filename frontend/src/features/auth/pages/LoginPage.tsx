import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { Button } from "@shared/components/Button";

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
    <div className="min-h-dvh bg-[var(--bg-paper)] flex items-center justify-center p-4 sm:p-6">
      <div className="card w-full max-w-[420px] shadow-[var(--shadow-sm)] animate-fade-up">
        <div className="px-6 sm:px-8 pt-8 pb-5 text-center flex flex-col items-center">
          <div className="w-10 h-10 rounded-[var(--r-lg)] bg-[var(--primary)] flex items-center justify-center font-serif font-semibold text-white text-lg mb-4 shadow-[var(--shadow-xs)]">
            E
          </div>
          <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
            Chào mừng trở lại
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1.5">
            Đăng nhập để tiếp tục với EduAdmin
          </p>
        </div>

        <div className="px-6 sm:px-8 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOAuthLogin("google")}
              disabled={isLoading}
              className="w-full py-2.5 min-h-[42px]"
              leftIcon={<GoogleIcon />}
            >
              Google
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOAuthLogin("mezon")}
              disabled={isLoading}
              className="w-full py-2.5 min-h-[42px]"
              leftIcon={<MezonIcon />}
            >
              Mezon
            </Button>
          </div>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-[var(--rule)]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-[var(--bg-surface)] px-3 text-[var(--ink-3)] font-semibold">
                Hoặc tiếp tục với
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-6 sm:px-8 pb-8 pt-3 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="p-3 bg-[var(--red-fill)] border border-[var(--red-border)] rounded-[var(--r-md)] text-[var(--red-text)] text-xs font-medium"
            >
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-username" className="input-label">
                Tên đăng nhập
              </label>
              <div className="input-field">
                <User size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  placeholder="Ví dụ: nva_2026…"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="input-label">
                Mật khẩu
              </label>
              <div className="input-field">
                <Lock size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-1 rounded transition-colors shrink-0"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            {isLoading ? "Đang xử lý…" : "Đăng nhập"}
          </Button>

          <div className="text-center pt-5 border-t border-[var(--rule)]">
            <p className="text-sm text-[var(--ink-2)]">
              Chưa có tài khoản?{" "}
              <Link
                to="/register"
                className="text-[var(--primary-text)] font-semibold hover:underline"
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
