import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Cake, Calendar, Phone } from "lucide-react";
import { Button, FormField, Input } from "@shared/components/ui";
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

const GENDER_OPTIONS = [
  { value: "Nam", label: "Nam" },
  { value: "Nữ", label: "Nữ" },
  { value: "Khác", label: "Khác" },
] as const;

export const RegisterStepPersonal: React.FC<RegisterStepPersonalProps> = ({
  formData,
  maxBirthDate,
  onChange,
  onSubmit,
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);

  return (
    <form onSubmit={onSubmit} className="space-y-4 px-6 sm:px-8 pb-8 pt-2">
      <FormField label="Số điện thoại" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="Ví dụ: 0912345678…"
            value={formData.phoneNumber}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                phoneNumber: normalizePhoneNumber(e.target.value),
              }))
            }
            required
            leftIcon={<Phone size={16} />}
          />
        )}
      </FormField>

      <FormField label="Ngày sinh" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            ref={dateInputRef}
            type="date"
            name="dateOfBirth"
            autoComplete="bday"
            max={maxBirthDate}
            value={formData.dateOfBirth}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, dateOfBirth: e.target.value }))
            }
            required
            className="[&::-webkit-calendar-picker-indicator]:hidden"
            leftIcon={<Cake size={16} />}
            rightElement={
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
                aria-label="Mở lịch chọn ngày sinh"
                className="p-1 -mr-1 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Calendar size={16} aria-hidden="true" />
              </button>
            }
          />
        )}
      </FormField>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-xs font-semibold text-[var(--ink-2)] mb-1">
          Giới tính <span className="text-[var(--red)]">*</span>
        </legend>
        <div
          role="radiogroup"
          aria-label="Giới tính"
          className="grid grid-cols-3 gap-2.5"
        >
          {GENDER_OPTIONS.map((opt) => {
            const isSelected = formData.gender === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() =>
                  onChange((prev) => ({ ...prev, gender: opt.value }))
                }
                className={[
                  "py-2.5 px-3 rounded-[var(--r-md)] border text-sm font-medium",
                  "transition-[background-color,border-color,color,transform] duration-140 ease-[var(--ease-out)] active:scale-[0.97]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                  isSelected
                    ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)] font-semibold"
                    : "border-[var(--rule-md)] bg-[var(--bg-surface)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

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
