import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Cake, Calendar, Phone } from "lucide-react";
import {
  normalizePhoneNumber,
  type RegisterFormData,
} from "../utils/registerValidation";

interface RegisterStepPersonalProps {
  formData: RegisterFormData;
  maxBirthDate: string;
  onChange: React.Dispatch<React.SetStateAction<RegisterFormData>>;
  onSubmit: (e: React.FormEvent) => void;
}

export const RegisterStepPersonal: React.FC<RegisterStepPersonalProps> = ({
  formData,
  maxBirthDate,
  onChange,
  onSubmit,
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);

  return (
    <form onSubmit={onSubmit} className="card-body space-y-4 px-8 pb-8 pt-2">
      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">SỐ ĐIỆN THOẠI</label>
        <div className="input-field">
          <Phone size={16} className="text-ink-3 shrink-0" />
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="Ví dụ: 0912345678"
            value={formData.phoneNumber}
            onChange={(e) =>
              onChange({
                ...formData,
                phoneNumber: normalizePhoneNumber(e.target.value),
              })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
        </div>
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">NGÀY SINH</label>
        <div className="input-field">
          <Cake size={16} className="text-ink-3 shrink-0" />
          <input
            ref={dateInputRef}
            type="date"
            max={maxBirthDate}
            value={formData.dateOfBirth}
            onChange={(e) =>
              onChange({ ...formData, dateOfBirth: e.target.value })
            }
            required
            className="focus:outline-none w-full bg-transparent text-ink-1 [&::-webkit-calendar-picker-indicator]:hidden"
          />
          <button
            type="button"
            onClick={() => {
              const input = dateInputRef.current;
              if (!input) return;
              if (typeof input.showPicker === "function") {
                input.showPicker();
              } else {
                input.focus();
              }
            }}
            className="text-ink-3 hover:text-ink-1 focus:outline-none flex items-center justify-center shrink-0 cursor-pointer"
            tabIndex={-1}
            aria-label="Chọn ngày sinh"
          >
            <Calendar size={16} />
          </button>
        </div>
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">GIỚI TÍNH</label>
        <div className="grid grid-cols-3 gap-2.5">
          {/* Nam */}
          <button
            type="button"
            onClick={() => onChange({ ...formData, gender: "Nam" })}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-[transform,background-color,border-color,color,opacity,box-shadow] ${
              formData.gender === "Nam"
                ? "border-blue-500 bg-blue-50/70 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "border-rule hover:bg-surface-2 dark:hover:bg-surface-dark-2 text-ink-2"
            }`}
          >
            <svg
              className="w-3.5 h-3.5 text-blue-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 3h5v5" />
              <path d="m21 3-6.75 6.75" />
              <circle cx="10" cy="14" r="6" />
            </svg>
            <span>Nam</span>
          </button>

          {/* Nữ */}
          <button
            type="button"
            onClick={() => onChange({ ...formData, gender: "Nữ" })}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-[transform,background-color,border-color,color,opacity,box-shadow] ${
              formData.gender === "Nữ"
                ? "border-pink-500 bg-pink-50/70 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300"
                : "border-rule hover:bg-surface-2 dark:hover:bg-surface-dark-2 text-ink-2"
            }`}
          >
            <svg
              className="w-3.5 h-3.5 text-pink-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="9" r="6" />
              <path d="M12 15v7" />
              <path d="M9 19h6" />
            </svg>
            <span>Nữ</span>
          </button>

          {/* Khác */}
          <button
            type="button"
            onClick={() => onChange({ ...formData, gender: "Khác" })}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-[transform,background-color,border-color,color,opacity,box-shadow] ${
              formData.gender === "Khác"
                ? "border-gray-500 bg-gray-100 text-ink-1 dark:bg-surface-dark-3 dark:text-ink-d1"
                : "border-rule hover:bg-surface-2 dark:hover:bg-surface-dark-2 text-ink-2"
            }`}
          >
            <svg
              className="w-3.5 h-3.5 text-gray-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="7" />
            </svg>
            <span>Khác</span>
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
