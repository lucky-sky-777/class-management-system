import React from "react";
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

const GENDERS = ["Nam", "Nữ", "Khác"] as const;

export const RegisterStepPersonal: React.FC<RegisterStepPersonalProps> = ({
  formData,
  maxBirthDate,
  onChange,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} className="px-7 pb-7 pt-2 space-y-4">
      <div>
        <label htmlFor="reg-phone" className="label-ui">
          Số điện thoại
        </label>
        <input
          id="reg-phone"
          name="tel"
          type="tel"
          autoComplete="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="Ví dụ: 0912345678…"
          value={formData.phoneNumber}
          onChange={(e) =>
            onChange({
              ...formData,
              phoneNumber: normalizePhoneNumber(e.target.value),
            })
          }
          required
          className="input-ui"
        />
      </div>

      <div>
        <label htmlFor="reg-dob" className="label-ui">
          Ngày sinh
        </label>
        <input
          id="reg-dob"
          name="bday"
          type="date"
          max={maxBirthDate}
          value={formData.dateOfBirth}
          onChange={(e) =>
            onChange({ ...formData, dateOfBirth: e.target.value })
          }
          required
          className="input-ui"
        />
      </div>

      <div>
        <span className="label-ui">Giới tính</span>
        <div
          role="radiogroup"
          aria-label="Giới tính"
          className="grid grid-cols-3 gap-2"
        >
          {GENDERS.map((g) => {
            const active = formData.gender === g;
            return (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ ...formData, gender: g })}
                className={`h-10 rounded-[var(--r-control)] border text-[13.5px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--ink-1)] text-[var(--bg-surface)] border-[var(--ink-1)]"
                    : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      <button type="submit" className="btn-ui btn-ui-primary w-full h-10 mt-1 text-[14px]">
        Tiếp tục
      </button>
    </form>
  );
};
