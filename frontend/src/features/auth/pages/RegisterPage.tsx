import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { AuthShell } from "../components/AuthShell";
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
    subtitle: "Thiết lập thông tin đăng nhập để bắt đầu sử dụng hệ thống.",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Bổ sung thông tin liên hệ và cá nhân hóa hồ sơ của bạn.",
  },
  3: {
    title: "Hồ sơ học tập",
    subtitle: "Giúp hệ thống gợi ý tài liệu, bạn học và nhóm học phù hợp.",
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
    <AuthShell>
      <div className="space-y-6">
        <RegisterStepIndicator step={step} />

        <div className="space-y-1.5">
          {step > 1 && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setLocalError(null);
                clearError();
                setStep((prev) => (prev - 1) as 1 | 2);
              }}
              className="mb-1 -ml-1.5 inline-flex items-center gap-1 rounded-ui-control px-1.5 py-1 text-ui-callout text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40"
            >
              <Icons.ArrowLeft size={15} />
              <span>Quay lại bước {step - 1}</span>
            </button>
          )}
          <h1 className="text-ui-large-title text-ink">{title}</h1>
          <p className="text-ui-body text-ink-2">{subtitle}</p>
        </div>

        {displayError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-ui-control border border-danger/25 bg-danger/8 px-3 py-2.5 text-ui-caption text-danger-text"
          >
            <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <div>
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
    </AuthShell>
  );
};
