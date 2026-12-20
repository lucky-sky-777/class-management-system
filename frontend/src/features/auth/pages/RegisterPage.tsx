import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, GraduationCap } from "lucide-react";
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
    subtitle: "Giúp Class Management cá nhân hóa trải nghiệm của bạn",
  },
  3: {
    title: "Hồ sơ học tập",
    subtitle: "Dùng để gợi ý tài liệu và nhóm học phù hợp",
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
    <div className="min-h-screen min-h-dvh bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <RegisterStepIndicator step={step} />

      {/* overflow-visible ensures university autocomplete dropdown never clips */}
      <div className="w-full max-w-[460px] rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] animate-fade-up relative overflow-visible">
        <div className="flex flex-col items-center px-6 sm:px-8 pt-8 pb-4 text-center relative">
          {step > 1 && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="absolute left-5 top-6 p-1.5 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color,transform] duration-140 active:scale-[0.95] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              aria-label="Quay lại bước trước"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}

          <div
            className="w-11 h-11 rounded-xl bg-[var(--primary-solid)] flex items-center justify-center text-white mb-4 shadow-[var(--shadow-sm)]"
            aria-hidden="true"
          >
            <GraduationCap size={24} strokeWidth={2.2} />
          </div>

          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1">{subtitle}</p>
        </div>

        {displayError && (
          <div className="px-6 sm:px-8 pb-2">
            <div role="alert" className="alert alert-danger">
              <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-xs font-medium">{displayError}</span>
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
      </div>
    </div>
  );
};
