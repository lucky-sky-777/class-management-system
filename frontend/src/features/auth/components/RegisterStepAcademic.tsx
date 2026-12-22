import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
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
    <form onSubmit={onSubmit} className="space-y-4">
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
              leftIcon={<Icons.Bank size={16} />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowSchoolDropdown((prev) => !prev)}
                  aria-label={
                    showSchoolDropdown
                      ? "Đóng danh sách trường"
                      : "Mở danh sách trường"
                  }
                  className="lg-press inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
                >
                  <Icons.ChevronDown
                    size={16}
                    className={cn(
                      "transition-transform duration-fast",
                      showSchoolDropdown && "rotate-180",
                    )}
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
            className="custom-scrollbar absolute top-full right-0 left-0 z-popover mt-1.5 max-h-52 overflow-y-auto rounded-ui-card border border-hairline-strong bg-surface p-1 shadow-elev-2"
          >
            {formData.school.trim().length < 3 ? (
              <div className="px-3 py-2 text-ui-caption text-ink-2">
                Nhập ít nhất 3 ký tự để tìm trường.
              </div>
            ) : isLoadingUniversities ? (
              <div className="px-3 py-2 text-ui-caption text-ink-2">
                Đang tải danh sách trường…
              </div>
            ) : universityError ? (
              <div className="px-3 py-2 text-ui-caption text-ink-2">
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
                    className={cn(
                      "flex w-full cursor-pointer items-center rounded-ui-control px-3 py-2 text-left text-ui-body transition-colors duration-fast",
                      isSelected
                        ? "bg-accent/[0.1] font-medium text-accent-strong"
                        : "text-ink hover:bg-ink/[0.05]",
                    )}
                  >
                    {schoolName}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-2 text-ui-caption text-ink-2">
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
            leftIcon={<Icons.AcademicCap size={16} />}
          />
        )}
      </FormField>

      <InterestSelector
        selected={formData.interests}
        onChange={(interests) =>
          onChange((prev) => ({ ...prev, interests }))
        }
      />

      <div className="pt-1">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Đang hoàn tất đăng ký…"
        >
          Hoàn thành đăng ký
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
