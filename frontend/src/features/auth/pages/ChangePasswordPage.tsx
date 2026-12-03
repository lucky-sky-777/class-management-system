import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button } from "@shared/components/Button";

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const {
    changePassword,
    isLoading: apiLoading,
    error: apiError,
  } = useAuthInternal();
  const showToast = useToastStore((state) => state.showToast);

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [show, setShow] = useState({ old: false, new: false, confirm: false });
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (formData.newPassword.length < 6) {
      setLocalError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setLocalError("Mật khẩu mới không khớp.");
      return;
    }

    const success = await changePassword(
      formData.oldPassword,
      formData.newPassword,
    );
    if (success) {
      showToast("Đổi mật khẩu thành công!", ToastType.SUCCESS);
      navigate("/");
    }
  };

  const fields: Array<{
    id: string;
    label: string;
    field: "oldPassword" | "newPassword" | "confirmPassword";
    icon: React.ReactNode;
    typeKey: "old" | "new" | "confirm";
    autoComplete: string;
  }> = [
    {
      id: "old-password",
      label: "Mật khẩu hiện tại",
      field: "oldPassword",
      icon: <Lock size={16} />,
      typeKey: "old",
      autoComplete: "current-password",
    },
    {
      id: "new-password",
      label: "Mật khẩu mới",
      field: "newPassword",
      icon: <KeyRound size={16} />,
      typeKey: "new",
      autoComplete: "new-password",
    },
    {
      id: "confirm-password",
      label: "Xác nhận mật khẩu mới",
      field: "confirmPassword",
      icon: <ShieldCheck size={16} />,
      typeKey: "confirm",
      autoComplete: "new-password",
    },
  ];

  return (
    <div className="max-w-lg mx-auto py-8 px-4 sm:px-6 animate-fade-up">
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          leftIcon={<ArrowLeft size={16} />}
        >
          Quay lại
        </Button>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h1 className="text-xl font-serif font-semibold text-[var(--ink-1)]">
              Đổi mật khẩu
            </h1>
            <p className="text-xs text-[var(--ink-3)] mt-1">
              Cập nhật mật khẩu để bảo vệ tài khoản của bạn
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-body space-y-4">
          {(localError || apiError) && (
            <div
              role="alert"
              className="p-3 text-xs font-medium text-[var(--red-text)] bg-[var(--red-fill)] rounded-[var(--r-md)] border border-[var(--red-border)]"
            >
              {localError || apiError}
            </div>
          )}

          {fields.map(({ id, label, field, icon, typeKey, autoComplete }) => (
            <div key={id} className="flex flex-col gap-1.5">
              <label htmlFor={id} className="input-label">
                {label}
              </label>
              <div className="input-field">
                <span className="text-[var(--ink-3)] shrink-0" aria-hidden="true">
                  {icon}
                </span>
                <input
                  id={id}
                  name={field}
                  type={show[typeKey] ? "text" : "password"}
                  autoComplete={autoComplete}
                  required
                  placeholder="••••••••"
                  value={formData[field]}
                  onChange={(e) =>
                    setFormData({ ...formData, [field]: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setShow((prev) => ({ ...prev, [typeKey]: !prev[typeKey] }))
                  }
                  aria-label={show[typeKey] ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
                  className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-1 rounded transition-colors shrink-0"
                >
                  {show[typeKey] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={apiLoading}
              className="w-full"
            >
              {apiLoading ? "Đang cập nhật…" : "Xác nhận đổi mật khẩu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
