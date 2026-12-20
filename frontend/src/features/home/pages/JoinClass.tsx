import React, { useState } from "react";
import { Button, Icons, UIInput } from "@/components/lg";
import { useHome } from "@features/home/hooks/useHome";
import type { JoinClassResult } from "@features/home/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Modal } from "@shared/components/ui/Modal";

interface JoinClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const JoinClassModal = ({
  isOpen,
  onClose,
  onSuccess,
}: JoinClassModalProps) => {
  const { joinClassMutation } = useHome();
  const [step, setStep] = useState<"INPUT" | "PENDING" | "SUCCESS">("INPUT");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [foundClass, setFoundClass] = useState<JoinClassResult | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep("INPUT");
      setCode("");
      setError("");
      setFoundClass(null);
    }, 250);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError("");

    try {
      const result = await joinClassMutation(code);
      const classData =
        (result as { data?: JoinClassResult })?.data || (result as JoinClassResult);

      const parsedClass: JoinClassResult = classData || { name: `Mã: ${code}` };
      setFoundClass(parsedClass);

      const isPending =
        parsedClass.type === "REQUESTED" ||
        parsedClass.userJoinStatus === "pending" ||
        parsedClass.status === "PENDING_REQUEST";

      const isAlreadyJoined =
        parsedClass.status === "JOINED" || parsedClass.userJoinStatus === "joined";

      if (isPending) {
        setStep("PENDING");
      } else if (isAlreadyJoined) {
        setStep("SUCCESS");
        showToast("Bạn đã là thành viên của lớp học này rồi!", ToastType.INFO);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 1000);
      } else {
        setStep("SUCCESS");
        showToast("Chào mừng bạn đã gia nhập lớp học!", ToastType.SUCCESS);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 1500);
      }
    } catch (err: unknown) {
      const apiError = err as {
        message?: string;
        response?: { status?: number; data?: { message?: string } };
      };

      const status = apiError.response?.status;
      const rawMessage = apiError.message || apiError.response?.data?.message || "";
      const lowerMsg = rawMessage.toLowerCase();

      let vietnameseMessage = "Có lỗi xảy ra, vui lòng thử lại.";

      if (lowerMsg.includes("not found") || lowerMsg.includes("404")) {
        vietnameseMessage = "Mã lớp học không tồn tại.";
      } else if (
        lowerMsg.includes("already") ||
        lowerMsg.includes("joined") ||
        lowerMsg.includes("user exists")
      ) {
        vietnameseMessage = "Bạn đã là thành viên của lớp học này rồi.";
      } else if (
        status === 409 ||
        lowerMsg.includes("request exists") ||
        lowerMsg.includes("pending")
      ) {
        setStep("PENDING");
        vietnameseMessage = "Bạn đã gửi yêu cầu tham gia lớp này trước đó rồi.";
        showToast(vietnameseMessage, ToastType.INFO);
        return;
      }

      showToast(vietnameseMessage, ToastType.ERROR);
      setError(vietnameseMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        step === "INPUT"
          ? "Tham gia lớp học"
          : step === "PENDING"
            ? "Đã gửi yêu cầu"
            : "Tham gia thành công"
      }
      footer={
        step === "INPUT" ? (
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="ui" onClick={handleClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              form="join-class-form"
              variant="accent"
              size="ui"
              disabled={loading || !code.trim()}
            >
              {loading ? "Đang kiểm tra..." : "Tham gia"}
            </Button>
          </div>
        ) : step === "PENDING" ? (
          <div className="flex justify-end">
            <Button type="button" variant="secondary" size="ui" onClick={handleClose}>
              Đóng
            </Button>
          </div>
        ) : undefined
      }
    >
      {step === "INPUT" && (
        <form id="join-class-form" onSubmit={handleJoin} className="flex flex-col gap-3">
          <p className="text-ui-callout text-ink-2">
            Nhập mã lớp do trưởng nhóm cung cấp để tham gia vào không gian học tập.
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="join-class-code" className="text-ui-subhead text-ink-2">
              Mã lớp học
            </label>
            <UIInput
              id="join-class-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Ví dụ: ABC123"
              icon={<Icons.Key size={16} />}
              autoFocus
            />
            {error && <p className="text-ui-callout text-danger-text">{error}</p>}
          </div>
        </form>
      )}

      {step === "PENDING" && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div className="grid size-11 place-items-center rounded-pill bg-warning/15 text-warning-text">
            <Icons.Clock size={22} />
          </div>
          <p className="text-ui-body text-ink-2">
            Bạn đã yêu cầu tham gia lớp{" "}
            <span className="font-medium text-ink">{foundClass?.name}</span>. Vui lòng chờ
            trưởng nhóm phê duyệt.
          </p>
        </div>
      )}

      {step === "SUCCESS" && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div className="grid size-11 place-items-center rounded-pill bg-success/15 text-success-text">
            <Icons.Success size={22} />
          </div>
          <p className="text-ui-body text-ink-2">
            Chào mừng bạn đến với lớp{" "}
            <span className="font-medium text-ink">{foundClass?.name}</span>.
          </p>
        </div>
      )}
    </Modal>
  );
};
