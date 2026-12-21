import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Eye, EyeOff } from "lucide-react";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";
import { fetchAndStoreCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { BrandMark } from "@shared/components/ui/BrandMark";

export const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error } = useAuthInternal();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    const success = await login({ username: username.trim(), password });
    if (success) {
      await fetchAndStoreCurrentUser(true);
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
    <div className="min-h-[100dvh] bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[396px] surface-card p-7 sm:p-8 shadow-[var(--shadow-sm)] animate-fade-up">
        <div className="flex flex-col items-center text-center mb-7">
          <BrandMark size={38} className="mb-4" />
          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
            Đăng nhập StudySpace
          </h1>
          <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
            Truy cập nhóm học và kho học liệu của bạn.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleOAuthLogin("google")}
            disabled={isLoading}
            className="btn-ui btn-ui-secondary h-10"
          >
            <GoogleIcon />
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => handleOAuthLogin("mezon")}
            disabled={isLoading}
            className="btn-ui btn-ui-secondary h-10"
          >
            <MezonIcon />
            <span>Mezon</span>
          </button>
        </div>

        <div className="relative my-6" role="separator">
          <div className="border-t border-[var(--rule)]" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-3 bg-[var(--bg-surface)] text-[12px] text-[var(--ink-3)]">
            hoặc
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[var(--r-control)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] text-[13px] font-medium"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="login-username" className="label-ui">
              Tên đăng nhập
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              spellCheck={false}
              placeholder="Nhập tên đăng nhập…"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="input-ui"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="label-ui">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu…"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-ui pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-ui btn-ui-primary w-full h-10 mt-2 text-[14px]"
          >
            {isLoading ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>

        <p className="text-center text-[13px] text-[var(--ink-2)] mt-6 pt-5 border-t border-[var(--rule)]">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-medium text-[var(--accent-text)] hover:underline"
          >
            Đăng ký
          </Link>
        </p>
      </div>
    </div>
  );
};
