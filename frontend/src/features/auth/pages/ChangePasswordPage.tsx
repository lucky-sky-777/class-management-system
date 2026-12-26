import { validNewPassword } from "../utils/registerValidation";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button, Card, FormField, Input } from "@shared/components/ui";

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
              aria-label={
                visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`
              }
              className="lg-press inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
            >
              {visible ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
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

    if (!validNewPassword(newPassword)) {
      setLocalError("Mật khẩu cần 15–64 ký tự và tối đa 72 byte UTF-8.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp.");
      return;
    }

    const success = await changePassword(oldPassword, newPassword);
    if (success) {
      showToast("Đổi mật khẩu thành công.", ToastType.SUCCESS);
      navigate(paths.login, { replace: true });
    }
  };

  const displayError = localError || apiError;

  return (
    <div className="mx-auto max-w-lg py-4">
      <Card as="section" className="rounded-ui-window p-6 sm:p-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 -ml-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-ui-control px-2 py-1 text-ui-callout font-medium text-ink-2 transition-colors duration-fast hover:bg-ink/[0.05] hover:text-ink"
        >
          <Icons.ArrowLeft size={15} />
          <span>Quay lại</span>
        </button>

        <h1 className="text-ui-title-1 text-ink">Đổi mật khẩu</h1>
        <p className="mt-1 mb-6 text-ui-callout text-ink-2">
          Sử dụng mật khẩu mạnh gồm tối thiểu 15 ký tự để bảo vệ tài khoản của bạn.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {displayError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-ui-control bg-danger/[0.12] p-3 text-ui-callout text-danger-text"
            >
              <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{displayError}</span>
            </div>
          )}

          <PasswordInput
            label="Mật khẩu hiện tại"
            name="oldPassword"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu hiện tại…"
            value={oldPassword}
            onChange={setOldPassword}
            icon={<Icons.Lock size={16} />}
          />

          <PasswordInput
            label="Mật khẩu mới"
            name="newPassword"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới…"
            value={newPassword}
            onChange={setNewPassword}
            icon={<Icons.Key size={16} />}
          />

          <PasswordInput
            label="Xác nhận mật khẩu mới"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới…"
            value={confirmPassword}
            onChange={setConfirmPassword}
            icon={<Icons.Shield size={16} />}
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={apiLoading}
              loadingText="Đang cập nhật…"
            >
              Xác nhận đổi mật khẩu
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
