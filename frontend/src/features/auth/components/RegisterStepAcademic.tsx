import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useUniversities } from "@features/university/hooks/useUniversities";
import { InterestSelector } from "@features/interest/components/InterestSelector";
import type { RegisterFormData } from "../utils/registerValidation";

interface RegisterStepAcademicProps {
  formData: RegisterFormData;
  isLoading: boolean;
  onChange: React.Dispatch<React.SetStateAction<RegisterFormData>>;
  onSubmit: (e: React.FormEvent) => void;
}

export const RegisterStepAcademic: React.FC<RegisterStepAcademicProps> = ({
  formData,
  isLoading,
  onChange,
  onSubmit,
}) => {
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const schoolDropdownRef = useRef<HTMLDivElement>(null);

  const {
    universities,
    isLoading: isLoadingUniversities,
    error: universityError,
  } = useUniversities(formData.school, showSchoolDropdown);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        schoolDropdownRef.current &&
        !schoolDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSchoolDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <form onSubmit={onSubmit} className="px-7 pb-7 pt-2 space-y-4">
      <div className="relative" ref={schoolDropdownRef}>
        <label htmlFor="reg-school" className="label-ui">
          Trường học
        </label>
        <div className="relative">
          <input
            id="reg-school"
            name="school"
            type="text"
            autoComplete="organization"
            placeholder="Nhập tối thiểu 3 ký tự để tìm trường…"
            value={formData.school}
            onFocus={() => setShowSchoolDropdown(true)}
            onChange={(e) => {
              onChange({ ...formData, school: e.target.value });
              setShowSchoolDropdown(true);
            }}
            className="input-ui pr-10"
          />
          <button
            type="button"
            onClick={() => setShowSchoolDropdown((prev) => !prev)}
            aria-label="Mở danh sách trường"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)]"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        {showSchoolDropdown ? (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-popover max-h-48 overflow-y-auto rounded-[12px] border border-[var(--rule-md)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-1 animate-popover-in">
            {formData.school.trim().length < 3 ? (
              <div className="px-3 py-2 text-[12.5px] text-[var(--ink-3)]">
                Nhập ít nhất 3 ký tự để tìm trường.
              </div>
            ) : isLoadingUniversities ? (
              <div className="px-3 py-2 text-[12.5px] text-[var(--ink-3)]">
                Đang tải danh sách trường…
              </div>
            ) : universityError ? (
              <div className="px-3 py-2 text-[12.5px] text-[var(--ink-3)]">
                {universityError}. Bạn vẫn có thể giữ tên đã nhập.
              </div>
            ) : universities.length > 0 ? (
              universities.map((schoolName) => (
                <button
                  key={schoolName}
                  type="button"
                  onClick={() => {
                    onChange({ ...formData, school: schoolName });
                    setShowSchoolDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-[8px] text-[13px] transition-colors ${
                    formData.school === schoolName
                      ? "bg-[var(--accent-subtle)] text-[var(--accent-text)] font-medium"
                      : "text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  {schoolName}
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-[12.5px] text-[var(--ink-3)]">
                Không tìm thấy trường phù hợp, bạn có thể giữ tên đã nhập.
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="reg-major" className="label-ui">
          Ngành học
        </label>
        <input
          id="reg-major"
          name="major"
          type="text"
          autoComplete="off"
          placeholder="Ví dụ: Khoa học máy tính…"
          value={formData.major}
          onChange={(e) => onChange({ ...formData, major: e.target.value })}
          className="input-ui"
        />
      </div>

      <InterestSelector
        selected={formData.interests}
        onChange={(interests) =>
          onChange((prev) => ({
            ...prev,
            interests,
          }))
        }
      />

      <button
        type="submit"
        disabled={isLoading}
        className="btn-ui btn-ui-primary w-full h-10 mt-1 text-[14px]"
      >
        {isLoading ? "Đang tạo tài khoản…" : "Hoàn tất đăng ký"}
      </button>
    </form>
  );
};
