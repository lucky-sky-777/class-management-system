import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { useUIStore } from "@app/store";
import { Card } from "@shared/components/ui";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { RegisterStepIndicator } from "../components/RegisterStepIndicator";
import { RegisterStepAccount } from "../components/RegisterStepAccount";
import { RegisterStepPersonal } from "../components/RegisterStepPersonal";
import { RegisterStepAcademic } from "../components/RegisterStepAcademic";
import {
  normalizePhoneNumber,
  validateRegisterStep1,
  validateRegisterStep2,
  type RegisterFormData,
} from "../utils/registerValidation";

const STEP_HEADERS: Record<1 | 2 | 3, { title: string; subtitle: string }> = {
  1: {
    title: "Tạo tài khoản mới",
    subtitle: "Tham gia nền tảng Học liệu & Nhóm học iClass.",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp iClass cá nhân hóa trải nghiệm của bạn.",
  },
  3: {
    title: "Hồ sơ học tập",
    subtitle: "Dùng để gợi ý tài liệu và nhóm học phù hợp.",
  },
};

function getLocalDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const RegisterPage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<RegisterFormData>({
    displayName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "",
    school: "",
    major: "",
    interests: [],
  });
  const [localError, setLocalError] = useState<string | null>(null);
  const maxBirthDate = useMemo(() => getLocalDateString(), []);

  const { signup, isLoading, error, clearError } = useAuthInternal();
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const navigate = useNavigate();

  const handleNextFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const validationError = validateRegisterStep1(formData);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setStep(2);
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const validationError = validateRegisterStep2(formData);
    if (validationError) {
      setLocalError(validationError);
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
      email: formData.email.trim(),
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
      navigate(paths.home);
    } else {
      setLocalError(result.error || "Đăng ký không thành công, vui lòng thử lại.");
    }
  };

  const { title, subtitle } = STEP_HEADERS[step];
  const displayError = error || localError;
  const isDark = theme === "dark";

  return (
    <div
      data-density="product"
      className="lg-root flex min-h-dvh flex-col bg-canvas-subtle text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
    >
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden flex-col justify-between border-r border-hairline bg-canvas p-10 lg:flex xl:p-14">
        <Link
          to={paths.landing}
          className="flex w-fit items-center gap-2.5 rounded-ui-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <Icons.AcademicCap size={22} className="text-accent-strong" />
          <span translate="no" className="text-ui-title-2 text-ink">
            iClass
          </span>
        </Link>

        <div className="my-auto max-w-md space-y-4 py-12">
          <h2 className="text-ui-large-title leading-tight text-ink">
            Khởi tạo tài khoản học tập.{" "}
            <span className="text-ink-2">
              Tham gia nhóm học và chia sẻ tài liệu chỉ trong vài bước.
            </span>
          </h2>
          <p className="text-ui-body leading-relaxed text-ink-2">
            Sau khi đăng ký, bạn có thể tạo nhóm học mới, nhập mã tham gia hoặc khám phá ngay kho học liệu mở cùng trợ lý AI.
          </p>
        </div>

        <div className="text-ui-subhead text-ink-3">
          Nền tảng Học liệu &amp; Nhóm học iClass · J97CLUB
        </div>
      </aside>

      {/* Right SignUp Column */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="absolute top-4 right-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
            }
            className="lg-press lg-hit inline-flex size-8 cursor-pointer items-center justify-center rounded-pill text-ink-2 transition-colors duration-fast hover:bg-ink/[0.06] hover:text-ink"
          >
            {isDark ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
          </button>
        </div>

        <div className="w-full max-w-[440px]">
          <div className="mb-4 flex items-center justify-center lg:hidden">
            <Link
              to={paths.landing}
              className="inline-flex items-center gap-2 rounded-ui-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <Icons.AcademicCap size={22} className="text-accent-strong" />
              <span translate="no" className="text-ui-title-2 text-ink">
                iClass
              </span>
            </Link>
          </div>

          <RegisterStepIndicator step={step} />

          <Card as="div" className="relative overflow-visible rounded-ui-window p-6 sm:p-8">
            <header className="mb-5 text-center lg:text-left">
              {step > 1 && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setLocalError(null);
                    clearError();
                    setStep((prev) => (prev - 1) as 1 | 2);
                  }}
                  className="mb-3 -ml-1.5 inline-flex w-fit cursor-pointer items-center gap-1 rounded-ui-control px-1.5 py-1 text-ui-caption font-medium text-ink-2 hover:bg-ink/[0.05] hover:text-ink disabled:opacity-40"
                  aria-label="Quay lại bước trước"
                >
                  <Icons.ArrowLeft size={14} />
                  <span>Bước trước</span>
                </button>
              )}

              <h1 className="text-ui-title-1 text-ink">{title}</h1>
              <p className="mt-1 text-ui-callout text-ink-2">{subtitle}</p>
            </header>

            {displayError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 flex items-start gap-2.5 rounded-ui-control bg-danger/[0.12] p-3 text-ui-callout text-danger-text"
              >
                <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1 leading-snug">
                  <span className="block font-medium">
                    Đăng ký không thành công
                  </span>
                  <span className="mt-0.5 block">{displayError}</span>
                </div>
              </div>
            )}

            {step === 1 && (
              <RegisterStepAccount
                formData={formData}
                onChange={setFormData}
                onSubmit={handleNextFromStep1}
              />
            )}

            {step === 2 && (
              <RegisterStepPersonal
                formData={formData}
                maxBirthDate={maxBirthDate}
                onChange={setFormData}
                onSubmit={handleNextFromStep2}
              />
            )}

            {step === 3 && (
              <RegisterStepAcademic
                formData={formData}
                isLoading={isLoading}
                onChange={setFormData}
                onSubmit={handleCompleteStep3}
              />
            )}
          </Card>

          <footer className="mt-6 text-center text-ui-subhead text-ink-3 lg:hidden">
            Nền tảng Học liệu &amp; Nhóm học iClass
          </footer>
        </div>
      </main>
    </div>
  );
};
