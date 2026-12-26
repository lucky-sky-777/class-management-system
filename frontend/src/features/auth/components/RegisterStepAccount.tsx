import React, { useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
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
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="Họ và tên" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            name="displayName"
            maxLength={100}
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Văn An…"
            value={formData.displayName}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, displayName: e.target.value }))
            }
            required
            leftIcon={<Icons.User size={16} />}
          />
        )}
      </FormField>

      <FormField label="Tên đăng nhập" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            name="username"
            maxLength={64}
            autoComplete="username"
            spellCheck={false}
            placeholder="Ví dụ: nguyenvanan_2026…"
            value={formData.username}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, username: e.target.value }))
            }
            required
            leftIcon={<Icons.User size={16} />}
          />
        )}
      </FormField>

      <FormField label="Email" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Ví dụ: ban@example.com"
            leftIcon={<Icons.Mail size={16} />}
            value={formData.email}
            maxLength={254}
            onChange={(e) => onChange((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
        )}
      </FormField>

      <FormField label="Mật khẩu" required helper="15–64 ký tự, tối đa 72 byte UTF-8">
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
            leftIcon={<Icons.Lock size={16} />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="lg-press inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
              >
                {showPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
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
            leftIcon={<Icons.Lock size={16} />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Ẩn mật khẩu xác nhận"
                    : "Hiện mật khẩu xác nhận"
                }
                className="lg-press inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
              >
                {showConfirmPassword ? (
                  <Icons.EyeOff size={16} />
                ) : (
                  <Icons.Eye size={16} />
                )}
              </button>
            }
          />
        )}
      </FormField>

      <div className="pt-1">
        <Button type="submit" variant="primary" size="lg" fullWidth>
          Tiếp tục
        </Button>
      </div>

      <div className="border-t border-hairline pt-4 text-center text-ui-callout text-ink-2">
        Đã có tài khoản?{" "}
        <Link
          to={paths.login}
          className="font-medium text-accent-strong hover:underline"
        >
          Đăng nhập ngay
        </Link>
      </div>
    </form>
  );
};
