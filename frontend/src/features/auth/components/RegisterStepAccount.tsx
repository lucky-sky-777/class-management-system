import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { Button, FormField, Input } from "@shared/components/ui";
import type { RegisterFormData } from "../utils/registerValidation";

interface RegisterStepAccountProps {
  formData: RegisterFormData;
  onChange: React.Dispatch<React.SetStateAction<RegisterFormData>>;
  onSubmit: (e: React.FormEvent) => void;
}

export const RegisterStepAccount: React.FC<RegisterStepAccountProps> = ({
  formData,
  onChange,
  onSubmit,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-4 px-6 sm:px-8 pb-8 pt-2">
      <FormField label="Họ và tên" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            name="displayName"
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Văn An…"
            value={formData.displayName}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, displayName: e.target.value }))
            }
            required
            leftIcon={<User size={16} />}
          />
        )}
      </FormField>

      <FormField label="Tên đăng nhập" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            name="username"
            autoComplete="username"
            spellCheck={false}
            placeholder="Ví dụ: nguyenvanan_2026…"
            value={formData.username}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, username: e.target.value }))
            }
            required
            leftIcon={<User size={16} />}
          />
        )}
      </FormField>

      <FormField label="Mật khẩu" required helper="Tối thiểu 6 ký tự">
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu…"
            value={formData.password}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, password: e.target.value }))
            }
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

      <FormField label="Xác nhận mật khẩu" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu…"
            value={formData.confirmPassword}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }))
            }
            required
            leftIcon={<Lock size={16} />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Ẩn mật khẩu xác nhận"
                    : "Hiện mật khẩu xác nhận"
                }
                className="p-1 -mr-1 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                {showConfirmPassword ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            }
          />
        )}
      </FormField>

      <Button type="submit" variant="primary" size="lg" fullWidth className="mt-2">
        Tiếp tục
      </Button>

      <div className="text-center pt-4 border-t border-[var(--rule)]">
        <p className="text-sm text-[var(--ink-2)]">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="text-[var(--primary)] font-semibold hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </form>
  );
};
