import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Icons,
  SegmentedControl,
  SmartLink,
  UICard,
  UIInput,
} from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useUniversities } from "@features/university/hook/useUniversities";
import { InterestSelector } from "@features/interest/components/InterestSelector";
import { cn } from "@/lib/cn";

const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

const normalizePhoneNumber = (raw: string): string => {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+84")) {
    return ("0" + cleaned.slice(3)).replace(/\D/g, "").slice(0, 10);
  }
  return cleaned.replace(/\D/g, "").slice(0, 10);
};

const STEPS: { num: 1 | 2 | 3; label: string; title: string; subtitle: string }[] = [
  {
    num: 1,
    label: "Tài khoản",
    title: "Tạo tài khoản",
    subtitle: "Bắt đầu hành trình học tập của bạn",
  },
  {
    num: 2,
    label: "Cơ bản",
    title: "Thông tin cơ bản",
    subtitle: "Giúp hệ thống hiểu hơn về bạn",
  },
  {
    num: 3,
    label: "Hồ sơ",
    title: "Hồ sơ cá nhân hóa",
    subtitle: "Dùng để gợi ý tài liệu và nhóm học phù hợp",
  },
];

export const RegisterPage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    displayName: "",
    username: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "" as "Nam" | "Nữ" | "Khác" | "",
    school: "",
    major: "",
    interests: [] as string[],
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const schoolDropdownRef = useRef<HTMLDivElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const maxBirthDate = new Date().toISOString().split("T")[0];

  const { signup, isLoading, error, clearError } = useAuthInternal();
  const navigate = useNavigate();

  const {
    universities,
    isLoading: isLoadingUniversities,
    error: universityError,
  } = useUniversities(formData.school, step === 3 && showSchoolDropdown);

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

  const currentStepMeta = STEPS[step - 1];

  const handleNextFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!formData.displayName.trim()) {
      setLocalError("Vui lòng nhập họ và tên.");
      return;
    }
    if (!formData.username.trim()) {
      setLocalError("Vui lòng nhập tên đăng nhập.");
      return;
    }
    if (!formData.password) {
      setLocalError("Vui lòng nhập mật khẩu.");
      return;
    }
    if (formData.password.length < 6) {
      setLocalError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setStep(2);
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const normalizedPhone = normalizePhoneNumber(formData.phoneNumber);
    if (!normalizedPhone) {
      setLocalError("Vui lòng nhập số điện thoại.");
      return;
    }
    if (!VN_PHONE_REGEX.test(normalizedPhone)) {
      setLocalError(
        "Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).",
      );
      return;
    }
    if (!formData.dateOfBirth.trim()) {
      setLocalError("Vui lòng nhập ngày sinh.");
      return;
    }
    if (!formData.gender) {
      setLocalError("Vui lòng chọn giới tính.");
      return;
    }

    setStep(3);
  };

  const handleCompleteStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const result = await signup({
      username: formData.username.trim(),
      password: formData.password,
      display_name: formData.displayName.trim(),
      phone: normalizePhoneNumber(formData.phoneNumber),
      school: formData.school.trim() || undefined,
      major: formData.major.trim() || undefined,
      date_of_birth: formData.dateOfBirth.trim(),
      gender: formData.gender,
      interests: formData.interests,
    });

    if (result.success) {
      navigate("/");
    } else {
      setLocalError(result.error || "Đăng ký không thành công, vui lòng thử lại.");
    }
  };

  const displayError = error || localError;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-app py-8">
      <div className="mb-5 w-full max-w-[29rem]">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const active = s.num <= step;
            const current = s.num === step;
            return (
              <div key={s.num} className="flex flex-col gap-1.5">
                <div
                  className={cn(
                    "h-1 rounded-pill transition-colors",
                    active ? "bg-accent-fill" : "bg-surface-3",
                  )}
                />
                <span
                  className={cn(
                    "text-ui-subhead tabular-nums",
                    current ? "text-ink" : "text-ink-2",
                  )}
                >
                  {s.num}. {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <UICard className="relative w-full max-w-[29rem] p-6 sm:p-8" padded={false}>
        <div className="relative flex flex-col items-center text-center">
          {step > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon-ui"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="absolute left-0 top-0"
              aria-label="Quay lại"
            >
              <Icons.ArrowLeft size={18} />
            </Button>
          )}

          <div className="mb-4 grid size-10 place-items-center rounded-ui-control bg-surface-2 text-ink ring-1 ring-hairline">
            <Icons.AcademicCap size={20} />
          </div>

          <h1 className="text-ui-title-1 text-ink">{currentStepMeta.title}</h1>
          <p className="mt-1 text-ui-callout text-ink-2">{currentStepMeta.subtitle}</p>
        </div>

        {displayError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text"
          >
            <Icons.Warning size={16} className="mt-0.5 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleNextFromStep1} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-display-name" className="text-ui-subhead text-ink-2">
                Họ và tên
              </label>
              <UIInput
                id="reg-display-name"
                type="text"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                required
                icon={<Icons.User size={16} />}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-username" className="text-ui-subhead text-ink-2">
                Tên đăng nhập
              </label>
              <UIInput
                id="reg-username"
                type="text"
                placeholder="Ví dụ: nva_2026"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                icon={<Icons.User size={16} />}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-password" className="text-ui-subhead text-ink-2">
                Mật khẩu
              </label>
              <div className="lg-ui-input">
                <Icons.Lock size={16} />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-confirm-password" className="text-ui-subhead text-ink-2">
                Xác nhận mật khẩu
              </label>
              <div className="lg-ui-input">
                <Icons.Lock size={16} />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
                  aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showConfirmPassword ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="accent" size="ui" className="mt-1 w-full">
              Tiếp tục
            </Button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleNextFromStep2} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-phone" className="text-ui-subhead text-ink-2">
                Số điện thoại
              </label>
              <UIInput
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Ví dụ: 0912345678"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    phoneNumber: normalizePhoneNumber(e.target.value),
                  })
                }
                required
                icon={<Icons.Phone size={16} />}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-dob" className="text-ui-subhead text-ink-2">
                Ngày sinh
              </label>
              <div className="lg-ui-input">
                <Icons.Calendar size={16} />
                <input
                  ref={dateInputRef}
                  id="reg-dob"
                  type="date"
                  max={maxBirthDate}
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  required
                  className="[&::-webkit-calendar-picker-indicator]:hidden"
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
                  className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
                  aria-label="Chọn ngày sinh"
                >
                  <Icons.CalendarDays size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-ui-subhead text-ink-2">Giới tính</span>
              <SegmentedControl
                aria-label="Chọn giới tính"
                size="sm"
                block
                options={[
                  { value: "Nam", label: "Nam" },
                  { value: "Nữ", label: "Nữ" },
                  { value: "Khác", label: "Khác" },
                ]}
                value={formData.gender || "Nam"}
                onChange={(val) => setFormData({ ...formData, gender: val as "Nam" | "Nữ" | "Khác" })}
              />
              {!formData.gender && (
                <p className="text-ui-caption text-ink-2">Chọn một mục để tiếp tục.</p>
              )}
            </div>

            <Button type="submit" variant="accent" size="ui" className="mt-1 w-full">
              Tiếp tục
            </Button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleCompleteStep3} className="mt-6 flex flex-col gap-4">
            <div className="relative flex flex-col gap-1.5" ref={schoolDropdownRef}>
              <label htmlFor="reg-school" className="text-ui-subhead text-ink-2">
                Trường học
              </label>
              <div className="lg-ui-input">
                <Icons.Bank size={16} />
                <input
                  id="reg-school"
                  type="text"
                  placeholder={
                    isLoadingUniversities
                      ? "Đang tải danh sách trường..."
                      : "Chọn hoặc nhập tên trường"
                  }
                  value={formData.school}
                  onFocus={() => setShowSchoolDropdown(true)}
                  onChange={(e) => {
                    setFormData({ ...formData, school: e.target.value });
                    setShowSchoolDropdown(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowSchoolDropdown((prev) => !prev)}
                  className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
                  aria-label="Mở danh sách trường"
                >
                  <Icons.ChevronDown size={16} />
                </button>
              </div>
              {showSchoolDropdown && (
                <div className="absolute left-0 right-0 top-full z-popover mt-1 max-h-48 overflow-y-auto rounded-ui-card border border-hairline bg-surface p-1 shadow-elev-2">
                  {formData.school.trim().length < 3 ? (
                    <div className="px-3 py-2 text-ui-callout text-ink-2">
                      Nhập ít nhất 3 ký tự để tìm trường.
                    </div>
                  ) : isLoadingUniversities ? (
                    <div className="px-3 py-2 text-ui-callout text-ink-2">
                      Đang tải danh sách trường...
                    </div>
                  ) : universityError ? (
                    <div className="px-3 py-2 text-ui-callout text-ink-2">
                      {universityError}. Bạn vẫn có thể nhập tên trường.
                    </div>
                  ) : universities.length > 0 ? (
                    universities.map((schoolName) => (
                      <button
                        key={schoolName}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, school: schoolName });
                          setShowSchoolDropdown(false);
                        }}
                        className={cn(
                          "w-full rounded-ui-control px-3 py-2 text-left text-ui-callout transition-colors hover:bg-ink/[0.05]",
                          formData.school === schoolName
                            ? "bg-accent/10 font-medium text-accent-strong"
                            : "text-ink",
                        )}
                      >
                        {schoolName}
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-ui-callout text-ink-2">
                      Không tìm thấy trường phù hợp, bạn có thể giữ tên đã nhập.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-major" className="text-ui-subhead text-ink-2">
                Ngành học
              </label>
              <UIInput
                id="reg-major"
                type="text"
                placeholder="Ví dụ: Công nghệ thông tin"
                value={formData.major}
                onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                icon={<Icons.AcademicCap size={16} />}
              />
            </div>

            <InterestSelector
              selected={formData.interests}
              onChange={(interests) => setFormData((prev) => ({ ...prev, interests }))}
            />

            <Button type="submit" variant="accent" size="ui" disabled={isLoading} className="mt-1 w-full">
              {isLoading ? "Đang đăng ký..." : "Hoàn thành đăng ký"}
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-hairline pt-4 text-center">
          <p className="text-ui-callout text-ink-2">
            Đã có tài khoản?{" "}
            <SmartLink href="/login" className="font-medium text-accent-strong hover:underline">
              Đăng nhập
            </SmartLink>
          </p>
        </div>
      </UICard>
    </div>
  );
};
