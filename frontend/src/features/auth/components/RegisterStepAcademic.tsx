import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, School, User } from "lucide-react";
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
    <form onSubmit={onSubmit} className="card-body space-y-4 px-8 pb-8 pt-2">
      <div
        className="input-wrap flex flex-col gap-1.5 relative"
        ref={schoolDropdownRef}
      >
        <label className="input-label">TRƯỜNG HỌC</label>
        <div className="input-field">
          <School size={16} className="text-ink-3 shrink-0" />
          <input
            type="text"
            placeholder={
              isLoadingUniversities
                ? "Đang tải danh sách trường..."
                : "Chọn hoặc nhập tên trường"
            }
            value={formData.school}
            onFocus={() => setShowSchoolDropdown(true)}
            onChange={(e) => {
              onChange({ ...formData, school: e.target.value });
              setShowSchoolDropdown(true);
            }}
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
          <button
            type="button"
            onClick={() => setShowSchoolDropdown((prev) => !prev)}
            className="text-ink-3 hover:text-ink-1 focus:outline-none flex items-center justify-center shrink-0"
            tabIndex={-1}
            aria-label="Mở danh sách trường"
          >
            <ChevronDown size={16} />
          </button>
        </div>
        {showSchoolDropdown && (
          <div className="absolute left-0 right-0 top-full mt-1 z-20 max-h-48 overflow-y-auto rounded-lg border border-rule bg-white dark:bg-surface-dark-2 shadow-lg">
            {formData.school.trim().length < 3 ? (
              <div className="px-3 py-2 text-xs text-ink-3">
                Nhập ít nhất 3 ký tự để tìm trường.
              </div>
            ) : isLoadingUniversities ? (
              <div className="px-3 py-2 text-xs text-ink-3">
                Đang tải danh sách trường...
              </div>
            ) : universityError ? (
              <div className="px-3 py-2 text-xs text-ink-3">
                {universityError}. Bạn vẫn có thể nhập tên trường.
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
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-surface-2 dark:hover:bg-surface-dark-3 transition-colors ${
                    formData.school === schoolName
                      ? "bg-blue-50 text-blue-700 font-medium dark:bg-blue-950/40 dark:text-blue-300"
                      : "text-ink-1"
                  }`}
                >
                  {schoolName}
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-xs text-ink-3">
                Không tìm thấy trường phù hợp, bạn có thể giữ tên đã nhập.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="input-wrap flex flex-col gap-1.5">
        <label className="input-label">NGÀNH HỌC</label>
        <div className="input-field">
          <User size={16} className="text-ink-3 shrink-0" />
          <input
            type="text"
            placeholder="Ví dụ: Công nghệ thông tin"
            value={formData.major}
            onChange={(e) => onChange({ ...formData, major: e.target.value })}
            className="focus:outline-none w-full bg-transparent text-ink-1"
          />
        </div>
      </div>

      {/* Lĩnh vực quan tâm */}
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
        className={`btn btn-primary w-full py-3 font-semibold rounded-lg text-sm uppercase tracking-wide mt-2 ${
          isLoading ? "opacity-70 cursor-not-allowed" : ""
        }`}
      >
        {isLoading ? "ĐANG ĐĂNG KÝ..." : "HOÀN THÀNH ĐĂNG KÝ"}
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
