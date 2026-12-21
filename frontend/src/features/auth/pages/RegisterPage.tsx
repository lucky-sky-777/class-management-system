import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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
    subtitle: "Bắt đầu hành trình học tập cùng Class Management",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp hoàn thiện hồ sơ học tập của bạn",
  },
  3: {
    title: "Hồ sơ cá nhân hóa",
    subtitle: "Dùng để gợi ý tài liệu và nhóm học phù hợp",
  },
};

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
  const maxBirthDate = new Date().toISOString().split("T")[0];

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
      setLocalError(
        result.error || "Đăng ký không thành công, vui lòng thử lại",
      );
    }
  };

  const { title, subtitle } = STEP_HEADERS[step];

  return (
    <div className="min-h-[100svh] bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <RegisterStepIndicator step={step} />

      <div className="w-full max-w-[460px] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] border border-[var(--rule)] rounded-[20px] animate-ui-dialog relative overflow-hidden">
        <div className="flex flex-col items-center pt-7 pb-3 px-7 relative">
          {step > 1 ? (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              aria-label="Quay lại bước trước"
              className="absolute left-5 top-6 w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors disabled:opacity-50"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
          ) : null}

          <div
            className="w-10 h-10 rounded-[12px] bg-[var(--ink-1)] text-[var(--canvas)] flex items-center justify-center text-sm font-semibold tracking-tight mb-4"
            aria-hidden="true"
          >
            CM
          </div>

          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
            {title}
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-1 text-center">
            {subtitle}
          </p>
        </div>

        {error || localError ? (
          <div className="px-7 pb-2">
            <div
              role="alert"
              className="px-3.5 py-2.5 bg-[var(--red-fill)] border border-[var(--red-border)] rounded-[10px] text-[var(--red-text)] text-[13px] font-medium"
            >
              {error || localError}
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <RegisterStepAccount
            formData={formData}
            onChange={setFormData}
            onSubmit={handleNextFromStep1}
          />
        ) : null}

        {step === 2 ? (
          <RegisterStepPersonal
            formData={formData}
            maxBirthDate={maxBirthDate}
            onChange={setFormData}
            onSubmit={handleNextFromStep2}
          />
        ) : null}

        {step === 3 ? (
          <RegisterStepAcademic
            formData={formData}
            isLoading={isLoading}
            onChange={setFormData}
            onSubmit={handleCompleteStep3}
          />
        ) : null}
      </div>
    </div>
  );
};
