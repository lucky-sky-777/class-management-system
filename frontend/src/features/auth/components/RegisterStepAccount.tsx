import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
    <form onSubmit={onSubmit} className="px-7 pb-7 pt-2 space-y-4">
      <div>
        <label htmlFor="reg-display-name" className="label-ui">
          Họ và tên
        </label>
        <input
          id="reg-display-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Ví dụ: Nguyễn Văn A…"
          value={formData.displayName}
          onChange={(e) =>
            onChange({ ...formData, displayName: e.target.value })
          }
          required
          className="input-ui"
        />
      </div>

      <div>
        <label htmlFor="reg-username" className="label-ui">
          Tên đăng nhập
        </label>
        <input
          id="reg-username"
          name="username"
          type="text"
          autoComplete="username"
          spellCheck={false}
          placeholder="Ví dụ: nva_2026…"
          value={formData.username}
          onChange={(e) => onChange({ ...formData, username: e.target.value })}
          required
          className="input-ui"
        />
      </div>

      <div>
        <label htmlFor="reg-password" className="label-ui">
          Mật khẩu
        </label>
        <div className="relative">
          <input
            id="reg-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Nhập mật khẩu…"
            value={formData.password}
            onChange={(e) => onChange({ ...formData, password: e.target.value })}
            required
            className="input-ui pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="reg-confirm-password" className="label-ui">
          Xác nhận mật khẩu
        </label>
        <div className="relative">
          <input
            id="reg-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu…"
            value={formData.confirmPassword}
            onChange={(e) =>
              onChange({ ...formData, confirmPassword: e.target.value })
            }
            required
            className="input-ui pr-10"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((p) => !p)}
            aria-label={showConfirmPassword ? "Ẩn xác nhận mật khẩu" : "Hiện xác nhận mật khẩu"}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors"
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button type="submit" className="btn-ui btn-ui-primary w-full h-10 mt-1 text-[14px]">
        Tiếp tục
      </button>
    </form>
  );
};
