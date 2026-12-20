import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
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
    <form onSubmit={onSubmit} className="space-y-4 px-6 pt-2 pb-7 sm:px-8">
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
            wrapperClassName="h-10"
            leftIcon={<Icons.Phone size={16} />}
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
            wrapperClassName="h-10"
            className="[&::-webkit-calendar-picker-indicator]:hidden"
            leftIcon={<Icons.Calendar size={16} />}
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
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 hover:text-ink"
              >
                <Icons.Calendar size={16} />
              </button>
            }
          />
        )}
      </FormField>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1 text-[13px] font-medium text-ink">
          Giới tính <span className="text-danger-text">*</span>
        </legend>
        <div
          role="radiogroup"
          aria-label="Giới tính"
          className="grid grid-cols-3 gap-2"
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
                className={cn(
                  "h-10 cursor-pointer rounded-lg border px-3 text-sm font-medium transition-colors",
                  isSelected
                    ? "border-accent bg-accent-soft text-accent-text"
                    : "border-border bg-surface text-ink hover:bg-surface-subtle",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <Button type="submit" variant="primary" size="lg" fullWidth>
        Tiếp tục
      </Button>

      <div className="border-t border-border pt-4 text-center">
        <p className="text-sm text-ink-2">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="font-medium text-accent-text hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </form>
  );
};
