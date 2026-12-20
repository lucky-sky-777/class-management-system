import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Lock, User } from "lucide-react";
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
    <form onSubmit={onSubmit} className="card-body space-y-4 px-8 pb-8 pt-2">
      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">HỌ VÀ TÊN</label>
        <div className="input-field">
          <User size={16} className="text-ink-3 shrink-0" />
          <input
            type="text"
            placeholder="Ví dụ: Nguyễn Văn A"
            value={formData.displayName}
            onChange={(e) =>
              onChange({ ...formData, displayName: e.target.value })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
        </div>
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">TÊN ĐĂNG NHẬP</label>
        <div className="input-field">
          <User size={16} className="text-ink-3 shrink-0" />
          <input
            type="text"
            placeholder="Ví dụ: nva_2026"
            value={formData.username}
            onChange={(e) =>
              onChange({ ...formData, username: e.target.value })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
        </div>
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">MẬT KHẨU</label>
        <div className="input-field">
          <Lock size={16} className="text-ink-3 shrink-0" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Mật khẩu"
            value={formData.password}
            onChange={(e) =>
              onChange({ ...formData, password: e.target.value })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-ink-3 hover:text-ink-1 focus:outline-none ml-2 flex items-center justify-center shrink-0"
            tabIndex={-1}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">XÁC NHẬN MẬT KHẨU</label>
        <div className="input-field">
          <Lock size={16} className="text-ink-3 shrink-0" />
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Nhập lại mật khẩu"
            value={formData.confirmPassword}
            onChange={(e) =>
              onChange({
                ...formData,
                confirmPassword: e.target.value,
              })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="text-ink-3 hover:text-ink-1 focus:outline-none ml-2 flex items-center justify-center shrink-0"
            tabIndex={-1}
            aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary w-full py-3 font-semibold rounded-lg text-sm uppercase tracking-wide mt-2"
      >
        TIẾP TỤC
      </button>

      <div className="text-center pt-4 border-t border-rule">
        <p className="text-xs text-ink-2">
          Đã có tài khoản?{" "}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </form>
  );
};
