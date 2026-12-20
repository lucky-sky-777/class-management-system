import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@shared/components/icons";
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
    title: "Tạo tài khoản",
    subtitle: "Bắt đầu hành trình học tập cùng Class Management.",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp Class Management cá nhân hóa trải nghiệm của bạn.",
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

  const { title, subtitle } = STEP_HEADERS[step];
  const displayError = error || localError;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas p-4 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 text-ink">
        <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-ink">
          <Icons.AcademicCap size={18} />
        </span>
        <span translate="no" className="text-sm font-semibold tracking-tight">
          Class Management
        </span>
      </div>

      <RegisterStepIndicator step={step} />

      <Card as="div" className="relative w-full max-w-md overflow-visible shadow-sm">
        <div className="relative flex flex-col px-6 pt-6 pb-3 sm:px-8">
          {step > 1 && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="mb-2 -ml-1.5 inline-flex w-fit cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-ink-2 hover:bg-surface-subtle hover:text-ink disabled:opacity-40"
              aria-label="Quay lại bước trước"
            >
              <Icons.ArrowLeft size={14} />
              <span>Bước trước</span>
            </button>
          )}

          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1 text-sm text-ink-2">{subtitle}</p>
        </div>

        {displayError && (
          <div className="px-6 pb-2 sm:px-8">
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs text-danger-text"
            >
              <Icons.AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{displayError}</span>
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
    </div>
  );
};
