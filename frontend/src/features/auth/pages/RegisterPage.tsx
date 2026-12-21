import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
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
    subtitle: "Bắt đầu hành trình học tập cùng Class Management.",
  },
  2: {
    title: "Thông tin cơ bản",
    subtitle: "Giúp hệ thống cá nhân hóa trải nghiệm của bạn.",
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
    <AuthShell>
      <div className="w-full max-w-md space-y-5">
        <RegisterStepIndicator step={step} />

        <div className="rounded-xl border border-hairline bg-surface shadow-elev-1">
          <div className="flex items-start gap-3 px-6 pt-6 pb-3 sm:px-8">
            {step > 1 && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setLocalError(null);
                  clearError();
                  setStep((prev) => (prev - 1) as 1 | 2);
                }}
                aria-label="Quay lại bước trước"
                className="cm-hit mt-0.5 -ml-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40"
              >
                <Icons.ArrowLeft size={17} />
              </button>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-semibold tracking-tight text-ink">
                {title}
              </h1>
              <p className="mt-1 text-sm text-ink-2">{subtitle}</p>
            </div>
          </div>

          {displayError && (
            <div className="px-6 pb-2 sm:px-8">
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-xs text-danger-text"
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
        </div>
      </div>
    </AuthShell>
  );
};
