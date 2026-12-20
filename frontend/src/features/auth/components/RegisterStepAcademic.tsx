import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, GraduationCap, School } from "lucide-react";
import { useUniversities } from "@features/university/hooks/useUniversities";
import { InterestSelector } from "@features/interest/components/InterestSelector";
import { Button, FormField, Input } from "@shared/components/ui";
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
  const listboxId = useId();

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
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSchoolDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <form onSubmit={onSubmit} className="space-y-4 px-6 sm:px-8 pb-8 pt-2">
      <div className="relative" ref={schoolDropdownRef}>
        <FormField label="Trường học">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              role="combobox"
              aria-expanded={showSchoolDropdown}
              aria-controls={listboxId}
              aria-autocomplete="list"
              autoComplete="off"
              placeholder={
                isLoadingUniversities
                  ? "Đang tải danh sách trường…"
                  : "Chọn hoặc nhập tên trường…"
              }
              value={formData.school}
              onFocus={() => setShowSchoolDropdown(true)}
              onChange={(e) => {
                onChange((prev) => ({ ...prev, school: e.target.value }));
                setShowSchoolDropdown(true);
              }}
              leftIcon={<School size={16} />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowSchoolDropdown((prev) => !prev)}
                  aria-label={
                    showSchoolDropdown
                      ? "Đóng danh sách trường"
                      : "Mở danh sách trường"
                  }
                  className="p-1 -mr-1 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-[color,transform] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform duration-150 ${
                      showSchoolDropdown ? "rotate-180" : ""
                    }`}
                  />
                </button>
              }
            />
          )}
        </FormField>

        {showSchoolDropdown && (
          <div
            id={listboxId}
            role="listbox"
            className="popover-surface origin-top absolute left-0 right-0 top-full mt-1.5 z-[200] max-h-52 overflow-y-auto rounded-[var(--r-lg)] border border-[var(--rule-md)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] py-1 custom-scrollbar"
          >
            {formData.school.trim().length < 3 ? (
              <div className="px-3.5 py-2.5 text-xs text-[var(--ink-3)]">
                Nhập ít nhất 3 ký tự để tìm trường.
              </div>
            ) : isLoadingUniversities ? (
              <div className="px-3.5 py-2.5 text-xs text-[var(--ink-3)]">
                Đang tải danh sách trường…
              </div>
            ) : universityError ? (
              <div className="px-3.5 py-2.5 text-xs text-[var(--ink-3)]">
                {universityError}. Bạn vẫn có thể giữ tên trường đã nhập.
              </div>
            ) : universities.length > 0 ? (
              universities.map((schoolName) => {
                const isSelected = formData.school === schoolName;
                return (
                  <button
                    key={schoolName}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange((prev) => ({ ...prev, school: schoolName }));
                      setShowSchoolDropdown(false);
                    }}
                    className={[
                      "w-full text-left px-3.5 py-2 text-sm transition-[background-color,color] duration-120",
                      isSelected
                        ? "bg-[var(--primary-fill)] text-[var(--primary-text)] font-semibold"
                        : "text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]",
                    ].join(" ")}
                  >
                    {schoolName}
                  </button>
                );
              })
            ) : (
              <div className="px-3.5 py-2.5 text-xs text-[var(--ink-3)]">
                Không tìm thấy trường phù hợp. Bạn có thể giữ tên đã nhập.
              </div>
            )}
          </div>
        )}
      </div>

      <FormField label="Ngành học">
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            autoComplete="off"
            placeholder="Ví dụ: Công nghệ thông tin…"
            value={formData.major}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, major: e.target.value }))
            }
            leftIcon={<GraduationCap size={16} />}
          />
        )}
      </FormField>

      <InterestSelector
        selected={formData.interests}
        onChange={(interests) =>
          onChange((prev) => ({ ...prev, interests }))
        }
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={isLoading}
        loadingText="Đang hoàn tất đăng ký…"
        className="mt-2"
      >
        Hoàn thành đăng ký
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
