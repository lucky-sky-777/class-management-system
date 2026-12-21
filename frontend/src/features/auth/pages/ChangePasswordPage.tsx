import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button, FormField, Input, PageHeader } from "@shared/components/ui";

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
              className="ws-icon-btn lg-hit -mr-1.5"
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
      navigate("/profile");
    }
  };

  const displayError = localError || apiError;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bảo mật & Mật khẩu"
        description="Cập nhật mật khẩu định kỳ để bảo vệ tài khoản học tập của bạn."
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <nav
          aria-label="Cài đặt tài khoản"
          className="rounded-ui-card border border-hairline bg-surface p-2 lg:col-span-3"
        >
          <ul className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            <li>
              <Link to="/profile" className="ws-nav-item whitespace-nowrap">
                <Icons.User />
                <span>Hồ sơ cá nhân</span>
              </Link>
            </li>
            <li>
              <Link
                to="/change-password"
                aria-current="page"
                className="ws-nav-item whitespace-nowrap"
              >
                <Icons.Key />
                <span>Đổi mật khẩu</span>
              </Link>
            </li>
          </ul>
        </nav>

        <section className="rounded-ui-card border border-hairline bg-surface p-5 sm:p-6 lg:col-span-6">
          <h2 className="text-ui-title-3 text-ink">Đổi mật khẩu</h2>
          <p className="mt-1 mb-5 text-ui-callout text-ink-2">
            Sử dụng mật khẩu tối thiểu 6 ký tự và khác với mật khẩu hiện tại.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {displayError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-ui-control border border-danger/25 bg-danger/8 px-3 py-2.5 text-ui-caption text-danger-text"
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

            <div className="flex items-center justify-end gap-2 border-t border-hairline pt-4">
              <Button variant="outline" onClick={() => navigate("/profile")}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={apiLoading}
                loadingText="Đang cập nhật…"
              >
                Lưu mật khẩu mới
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
