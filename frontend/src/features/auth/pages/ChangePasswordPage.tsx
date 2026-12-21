import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Input } from "@shared/components/ui/Input";
import { Button } from "@shared/components/ui/Button";

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((s) => s.showToast);
  const { changePassword, isLoading, error: apiError } = useAuthInternal();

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
      setLocalError("Mật khẩu mới cần tối thiểu 6 ký tự.");
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp.");
      return;
    }

    const success = await changePassword(
      formData.oldPassword,
      formData.newPassword,
    );
    if (success) {
      showToast("Đổi mật khẩu thành công.", ToastType.SUCCESS);
      navigate("/");
    }
  };

  const renderToggle = (key: "old" | "new" | "confirm") => (
    <button
      type="button"
      onClick={() => setShow((prev) => ({ ...prev, [key]: !prev[key] }))}
      aria-label={show[key] ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
      className="p-1 text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors rounded"
    >
      {show[key] ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
    </button>
  );

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] mb-6 transition-colors"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Quay lại
      </button>

      <div className="bg-[var(--bg-surface)] p-6 sm:p-7 rounded-2xl border border-[var(--rule)]">
        <h1 className="text-[20px] font-semibold text-[var(--ink-1)] tracking-[-0.018em]">
          Đổi mật khẩu
        </h1>
        <p className="text-[13px] text-[var(--ink-3)] mt-1 mb-6">
          Sử dụng mật khẩu tối thiểu 6 ký tự để bảo vệ tài khoản.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {localError || apiError ? (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-[13px] font-medium text-[var(--red-text)] bg-[var(--red-fill)] rounded-[10px] border border-[var(--red-border)]"
            >
              {localError || apiError}
            </div>
          ) : null}

          <Input
            label="Mật khẩu hiện tại"
            name="oldPassword"
            type={show.old ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu hiện tại…"
            required
            value={formData.oldPassword}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, oldPassword: e.target.value }))
            }
            trailingSlot={renderToggle("old")}
          />

          <Input
            label="Mật khẩu mới"
            name="newPassword"
            type={show.new ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới…"
            required
            value={formData.newPassword}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, newPassword: e.target.value }))
            }
            trailingSlot={renderToggle("new")}
          />

          <Input
            label="Xác nhận mật khẩu mới"
            name="confirmPassword"
            type={show.confirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới…"
            required
            value={formData.confirmPassword}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }))
            }
            trailingSlot={renderToggle("confirm")}
          />

          <div className="pt-2 flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Hủy
            </Button>
            <Button type="submit" variant="accent" isLoading={isLoading}>
              {isLoading ? "Đang lưu…" : "Lưu mật khẩu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
