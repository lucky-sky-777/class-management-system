import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.showToast);
  const { changePassword, isLoading: apiLoading, error: apiError } = useAuthInternal();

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

    if (formData.newPassword !== formData.confirmPassword) {
      setLocalError("Mật khẩu mới và xác nhận không khớp.");
      return;
    }

    const success = await changePassword(
      formData.oldPassword,
      formData.newPassword,
    );
    if (success) {
      showToast("Đã cập nhật mật khẩu.", ToastType.SUCCESS);
      navigate("/profile");
    }
  };

  const fields: Array<{
    id: string;
    label: string;
    key: "oldPassword" | "newPassword" | "confirmPassword";
    toggleKey: "old" | "new" | "confirm";
    autoComplete: string;
  }> = [
    {
      id: "cp-old",
      label: "Mật khẩu hiện tại",
      key: "oldPassword",
      toggleKey: "old",
      autoComplete: "current-password",
    },
    {
      id: "cp-new",
      label: "Mật khẩu mới",
      key: "newPassword",
      toggleKey: "new",
      autoComplete: "new-password",
    },
    {
      id: "cp-confirm",
      label: "Xác nhận mật khẩu mới",
      key: "confirmPassword",
      toggleKey: "confirm",
      autoComplete: "new-password",
    },
  ];

  return (
    <div className="max-w-[460px] mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="btn-ui btn-ui-ghost btn-ui-sm -ml-2 mb-4"
      >
        <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>Quay lại</span>
      </button>

      <div className="surface-card p-6 sm:p-7">
        <h1 className="text-[20px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
          Đổi mật khẩu
        </h1>
        <p className="text-[13px] text-[var(--ink-2)] mt-1 mb-6">
          Sử dụng mật khẩu mạnh, khác với các tài khoản khác của bạn.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {localError || apiError ? (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[var(--r-control)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] text-[13px] font-medium"
            >
              {localError || apiError}
            </div>
          ) : null}

          {fields.map(({ id, label, key, toggleKey, autoComplete }) => (
            <div key={id}>
              <label htmlFor={id} className="label-ui">
                {label}
              </label>
              <div className="relative">
                <input
                  id={id}
                  name={key}
                  type={show[toggleKey] ? "text" : "password"}
                  autoComplete={autoComplete}
                  required
                  value={formData[key]}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="input-ui pr-10"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShow((prev) => ({ ...prev, [toggleKey]: !prev[toggleKey] }))
                  }
                  aria-label={show[toggleKey] ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors"
                >
                  {show[toggleKey] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-ui btn-ui-secondary"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={apiLoading}
              className="btn-ui btn-ui-primary"
            >
              {apiLoading ? "Đang lưu…" : "Cập nhật mật khẩu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
