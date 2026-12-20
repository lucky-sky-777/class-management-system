import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Icons, UICard } from "@/components/lg";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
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
      setLocalError("Mật khẩu mới không khớp.");
      return;
    }

    const success = await changePassword(formData.oldPassword, formData.newPassword);
    if (success) {
      showToast("Đổi mật khẩu thành công.", ToastType.SUCCESS);
      navigate("/");
    }
  };

  const renderInput = (
    id: string,
    label: string,
    field: "oldPassword" | "newPassword" | "confirmPassword",
    icon: React.ReactNode,
    typeKey: "old" | "new" | "confirm",
  ) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-ui-subhead text-ink-2">
        {label}
      </label>
      <div className="lg-ui-input">
        {icon}
        <input
          id={id}
          type={show[typeKey] ? "text" : "password"}
          required
          value={formData[field]}
          onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => ({ ...prev, [typeKey]: !prev[typeKey] }))}
          className="grid size-6 shrink-0 place-items-center rounded-pill text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
          aria-label={show[typeKey] ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          {show[typeKey] ? <Icons.EyeOff size={16} /> : <Icons.Eye size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[28rem] flex-col gap-app-gap py-4">
      <div>
        <Button type="button" variant="ghost" size="ui" onClick={() => navigate(-1)}>
          <Icons.ArrowLeft size={16} />
          Quay lại
        </Button>
      </div>

      <UICard className="p-6" padded={false}>
        <h2 className="text-ui-title-2 text-ink">Đổi mật khẩu</h2>
        <p className="mt-1 text-ui-callout text-ink-2">
          Nhập mật khẩu hiện tại và mật khẩu mới để cập nhật bảo mật tài khoản.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          {(localError || apiError) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text"
            >
              <Icons.Warning size={16} className="mt-0.5 shrink-0" />
              <span>{localError || apiError}</span>
            </div>
          )}

          {renderInput("cp-old", "Mật khẩu hiện tại", "oldPassword", <Icons.Lock size={16} />, "old")}
          {renderInput("cp-new", "Mật khẩu mới", "newPassword", <Icons.Key size={16} />, "new")}
          {renderInput(
            "cp-confirm",
            "Xác nhận mật khẩu mới",
            "confirmPassword",
            <Icons.ShieldCheck size={16} />,
            "confirm",
          )}

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="ui" onClick={() => navigate(-1)}>
              Hủy
            </Button>
            <Button type="submit" variant="accent" size="ui" disabled={apiLoading}>
              {apiLoading ? "Đang lưu..." : "Xác nhận đổi mật khẩu"}
            </Button>
          </div>
        </form>
      </UICard>
    </div>
  );
};
