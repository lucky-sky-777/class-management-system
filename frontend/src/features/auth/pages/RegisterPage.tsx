import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { RegisterStepIndicator } from "../components/RegisterStepIndicator";
import { RegisterStepAccount } from "../components/RegisterStepAccount";
import { RegisterStepPersonal } from "../components/RegisterStepPersonal";
import { RegisterStepAcademic } from "../components/RegisterStepAcademic";
import { BrandMark } from "@shared/components/ui/BrandMark";
import {
  normalizePhoneNumber,
  validateRegisterStep1,
  validateRegisterStep2,
  type RegisterFormData,
} from "../utils/registerValidation";

const STEP_HEADERS: Record<1 | 2 | 3, { title: string; subtitle: string }> = {
  1: {
    title: "Tạo tài khoản",
    subtitle: "Bắt đầu không gian học tập cùng StudySpace.",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp thành viên khác dễ dàng nhận ra bạn.",
  },
  3: {
    title: "Cá nhân hóa gợi ý",
    subtitle: "Chọn trường, ngành học và chủ đề bạn quan tâm.",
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
        result.error || "Đăng ký không thành công, vui lòng thử lại.",
      );
    }
  };

  const { title, subtitle } = STEP_HEADERS[step];

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[448px]">
        <div className="flex justify-center mb-4">
          <RegisterStepIndicator step={step} />
        </div>

        <div className="surface-card shadow-[var(--shadow-sm)] overflow-hidden animate-fade-up">
          <div className="relative pt-7 pb-4 px-7 flex flex-col items-center text-center">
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
                className="absolute left-5 top-6 w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors disabled:opacity-50"
              >
                <ArrowLeft size={18} strokeWidth={1.75} />
              </button>
            ) : null}

            <BrandMark size={36} className="mb-3.5" />
            <h1 className="text-[21px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
              {title}
            </h1>
            <p className="text-[13px] text-[var(--ink-2)] mt-1">{subtitle}</p>
          </div>

          {error || localError ? (
            <div className="px-7 pb-2">
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-[var(--r-control)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] text-[13px] font-medium"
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

        <p className="text-center text-[13px] text-[var(--ink-2)] mt-5">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="font-medium text-[var(--accent-text)] hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};
