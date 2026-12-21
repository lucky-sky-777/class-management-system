import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Eye, EyeOff } from "lucide-react";
import { GoogleIcon, MezonIcon } from "@shared/components/icons";
import { BASE_URL } from "@services/api-client";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { Input } from "@shared/components/ui/Input";
import { Button } from "@shared/components/ui/Button";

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
  };

  return (
    <div className="min-h-[100svh] bg-[var(--bg-paper)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[400px] bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[20px] shadow-[var(--shadow-sm)] p-7 sm:p-8 animate-ui-dialog">
        <div className="flex flex-col items-center text-center mb-7">
          <div
            className="w-10 h-10 rounded-[12px] bg-[var(--ink-1)] text-[var(--canvas)] flex items-center justify-center text-sm font-semibold tracking-tight mb-4"
            aria-hidden="true"
          >
            CM
          </div>
          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em] leading-7">
            Đăng nhập
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-1">
            Tiếp tục vào không gian học tập Class Management
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleOAuthLogin("google")}
            disabled={isLoading}
            className="w-full rounded-[10px]"
          >
            <GoogleIcon />
            <span>Google</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleOAuthLogin("mezon")}
            disabled={isLoading}
            className="w-full rounded-[10px]"
          >
            <MezonIcon />
            <span>Mezon</span>
          </Button>
        </div>

        <div className="relative flex items-center my-5">
          <div className="flex-1 border-t border-[var(--rule)]" />
          <span className="px-3 text-[12px] text-[var(--ink-3)]">hoặc</span>
          <div className="flex-1 border-t border-[var(--rule)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[10px] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] text-[13px] font-medium"
            >
              {error}
            </div>
          ) : null}

          <Input
            label="Tên đăng nhập"
            name="username"
            type="text"
            autoComplete="username"
            spellCheck={false}
            placeholder="Nhập tên đăng nhập…"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <Input
            label="Mật khẩu"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu…"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            trailingSlot={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="p-1 text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors rounded"
              >
                {showPassword ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            }
          />

          <Button
            type="submit"
            variant="accent"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-2 rounded-[10px]"
          >
            {isLoading ? "Đang đăng nhập…" : "Đăng nhập"}
          </Button>
        </form>

        <p className="text-center text-[13px] text-[var(--ink-2)] mt-6 pt-5 border-t border-[var(--rule)]">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-medium text-[var(--primary-text)] hover:underline"
          >
            Đăng ký
          </Link>
        </p>
      </div>
    </div>
  );
};
