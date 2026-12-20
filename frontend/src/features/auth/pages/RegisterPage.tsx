import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";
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
    subtitle: "Bắt đầu hành trình cùng StudySpace",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp StudySpace hiểu hơn về bạn",
  },
  3: {
    title: "Hồ sơ cá nhân hóa",
    subtitle: "Dùng để gợi ý tài liệu và các nhóm học phù hợp",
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
    <div className="min-h-screen bg-[#f3f4f6] dark:bg-paper-dark flex flex-col items-center justify-center p-4 sm:p-6">
      <RegisterStepIndicator step={step} />

      <div className="card w-full max-w-[460px] bg-white dark:bg-surface-dark-1 shadow-sm border border-gray-200 dark:border-rule-dark rounded-2xl animate-fade-up relative overflow-hidden">
        <div className="card-header flex-col items-center pt-8 pb-4 px-8 border-none relative">
          {step > 1 && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="absolute left-6 top-7 text-ink-3 hover:text-ink-1 transition-colors p-1 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-dark-2 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Quay lại"
            >
              <ArrowLeft size={22} />
            </button>
          )}

          <div className="w-12 h-12 rounded-xl border-2 border-[#00a8e8] flex items-center justify-center text-[#00a8e8] mb-3.5">
            <GraduationCap size={28} />
          </div>

          <h1 className="text-2xl font-bold text-ink-1 tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-ink-3 mt-1.5 text-center">{subtitle}</p>
        </div>

        {(error || localError) && (
          <div className="px-8 pb-2">
            <div className="p-3 bg-ink-red-fill border border-ink-red-border rounded-lg text-ink-red-text text-xs font-medium animate-pulse-dot">
              {error || localError}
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
