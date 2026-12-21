import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  FormField,
  Input,
  PageHeader,
} from "@shared/components/ui";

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
              className="cm-hit -mr-1 grid place-items-center rounded p-1 text-ink-3 hover:text-ink"
            >
              {visible ? <Icons.EyeOff size={15} /> : <Icons.Eye size={15} />}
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

  const checks = [
    {
      label: "Tối thiểu 6 ký tự",
      met: newPassword.length >= 6,
    },
    {
      label: "Khác với mật khẩu hiện tại",
      met: Boolean(newPassword) && newPassword !== oldPassword,
    },
    {
      label: "Khớp với mật khẩu xác nhận",
      met: Boolean(newPassword) && newPassword === confirmPassword,
    },
  ];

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
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        breadcrumb={
          <div className="flex items-center gap-1.5">
            <Link to="/profile" className="hover:text-ink hover:underline">
              Hồ sơ cá nhân
            </Link>
            <Icons.ChevronRight size={12} />
            <span className="text-ink-2">Đổi mật khẩu</span>
          </div>
        }
        title="Đổi mật khẩu"
        description="Cập nhật mật khẩu định kỳ để giữ tài khoản học tập an toàn."
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Thông tin mật khẩu</h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              {displayError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-xs text-danger-text"
                >
                  <Icons.AlertCircle size={15} className="mt-0.5 shrink-0" />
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
                icon={<Icons.Lock size={15} />}
              />

              <PasswordInput
                label="Mật khẩu mới"
                name="newPassword"
                autoComplete="new-password"
                placeholder="Nhập mật khẩu mới…"
                value={newPassword}
                onChange={setNewPassword}
                icon={<Icons.Key size={15} />}
              />

              <PasswordInput
                label="Xác nhận mật khẩu mới"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu mới…"
                value={confirmPassword}
                onChange={setConfirmPassword}
                icon={<Icons.Shield size={15} />}
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => navigate(-1)}
                  disabled={apiLoading}
                >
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
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Yêu cầu bảo mật</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <ul className="space-y-2.5">
              {checks.map((item) => (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-center gap-2.5 text-xs",
                    item.met ? "text-success-text" : "text-ink-2",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full border",
                      item.met
                        ? "border-success/30 bg-success/10 text-success-text"
                        : "border-hairline-strong bg-surface-2 text-ink-4",
                    )}
                  >
                    <Icons.Check size={12} />
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-hairline pt-3 text-xs leading-relaxed text-ink-3">
              Khuyến nghị kết hợp chữ hoa, chữ thường và chữ số để tăng độ mạnh
              cho mật khẩu.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
