import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button, FormField, Input } from "@shared/components/ui";

interface PasswordInputProps {
  label: string;
  name: string;
  autoComplete: string;
  value: string;
  placeholder: string;
  icon: React.ReactNode;
  onChange: (value: string) => void;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  name,
  autoComplete,
  value,
  placeholder,
  icon,
  onChange,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <FormField label={label} required>
      {(fieldProps) => (
        <Input
          {...fieldProps}
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          leftIcon={icon}
          rightElement={
            <button
              type="button"
              onClick={() => setVisible((prev) => !prev)}
              aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
              className="p-1 -mr-1 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {visible ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          }
        />
      )}
    </FormField>
  );
};

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const { changePassword, isLoading: apiLoading, error: apiError } = useAuthInternal();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (newPassword.length < 6) {
      setLocalError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp.");
      return;
    }

    const success = await changePassword(oldPassword, newPassword);
    if (success) {
      showToast("Đổi mật khẩu thành công.", ToastType.SUCCESS);
      navigate("/");
    }
  };

  const displayError = localError || apiError;

  return (
    <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-sm)] border border-[var(--rule)] animate-fade-up">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] mb-5 rounded-[var(--r-sm)] px-1 py-0.5 -ml-1 transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Quay lại</span>
        </button>

        <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
          Đổi mật khẩu
        </h1>
        <p className="text-sm text-[var(--ink-3)] mt-1 mb-6">
          Sử dụng mật khẩu mạnh gồm tối thiểu 6 ký tự để bảo vệ tài khoản.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {displayError && (
            <div role="alert" className="alert alert-danger">
              <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-xs font-medium">{displayError}</span>
            </div>
          )}

          <PasswordInput
            label="Mật khẩu hiện tại"
            name="oldPassword"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu hiện tại…"
            value={oldPassword}
            onChange={setOldPassword}
            icon={<Lock size={16} />}
          />

          <PasswordInput
            label="Mật khẩu mới"
            name="newPassword"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới…"
            value={newPassword}
            onChange={setNewPassword}
            icon={<KeyRound size={16} />}
          />

          <PasswordInput
            label="Xác nhận mật khẩu mới"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới…"
            value={confirmPassword}
            onChange={setConfirmPassword}
            icon={<ShieldCheck size={16} />}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={apiLoading}
            loadingText="Đang cập nhật…"
            className="mt-2"
          >
            Xác nhận đổi mật khẩu
          </Button>
        </form>
      </div>
    </div>
  );
};
