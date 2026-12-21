import React, { useState } from "react";
import { Clock, CheckCircle2, Loader2 } from "lucide-react";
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
    }, 200);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await joinClassMutation(code.trim());
      const classData =
        (result as { data?: JoinClassResult })?.data ||
        (result as JoinClassResult);

      const parsedClass: JoinClassResult = classData || { name: `Mã: ${code}` };
      setFoundClass(parsedClass);

      const isPending =
        parsedClass.type === "REQUESTED" ||
        parsedClass.userJoinStatus === "pending" ||
        parsedClass.status === "PENDING_REQUEST";

      const isAlreadyJoined =
        parsedClass.status === "JOINED" ||
        parsedClass.userJoinStatus === "joined";

      if (isPending) {
        setStep("PENDING");
      } else if (isAlreadyJoined) {
        setStep("SUCCESS");
        showToast("Bạn đã là thành viên của nhóm này.", ToastType.INFO);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 900);
      } else {
        setStep("SUCCESS");
        showToast("Đã tham gia nhóm học.", ToastType.SUCCESS);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 1200);
      }
    } catch (err: unknown) {
      const apiError = err as {
        message?: string;
        response?: { status?: number; data?: { message?: string } };
      };

      const status = apiError.response?.status;
      const rawMessage =
        apiError.message || apiError.response?.data?.message || "";
      const lowerMsg = rawMessage.toLowerCase();

      let vietnameseMessage = "Có lỗi xảy ra, vui lòng thử lại.";

      if (lowerMsg.includes("not found") || lowerMsg.includes("404")) {
        vietnameseMessage = "Mã nhóm học không tồn tại.";
      } else if (
        lowerMsg.includes("already") ||
        lowerMsg.includes("joined") ||
        lowerMsg.includes("user exists")
      ) {
        vietnameseMessage = "Bạn đã là thành viên của nhóm này.";
      } else if (
        status === 409 ||
        lowerMsg.includes("request exists") ||
        lowerMsg.includes("pending")
      ) {
        setStep("PENDING");
        vietnameseMessage = "Bạn đã gửi yêu cầu tham gia nhóm này trước đó.";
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
          ? "Tham gia bằng mã nhóm"
          : step === "PENDING"
            ? "Đã gửi yêu cầu"
            : "Tham gia thành công"
      }
      footer={
        step === "INPUT" ? (
          <>
            <button
              type="button"
              onClick={handleClose}
              className="btn-ui btn-ui-secondary"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              form="join-class-form"
              disabled={loading || !code.trim()}
              className="btn-ui btn-ui-primary"
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : null}
              <span>{loading ? "Đang kiểm tra..." : "Tham gia"}</span>
            </button>
          </>
        ) : step === "PENDING" ? (
          <button
            type="button"
            onClick={handleClose}
            className="btn-ui btn-ui-secondary"
          >
            Đóng
          </button>
        ) : undefined
      }
    >
      {step === "INPUT" ? (
        <form id="join-class-form" onSubmit={handleJoin} className="space-y-3">
          <p className="text-[13px] text-[var(--ink-2)]">
            Nhập mã mời do chủ nhóm hoặc quản trị viên cung cấp.
          </p>
          <div>
            <label htmlFor="join-class-code" className="label-ui">
              Mã nhóm học <span className="text-[var(--red-text)]">*</span>
            </label>
            <input
              id="join-class-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Ví dụ: ABC123"
              className="input-ui font-mono text-[15px] font-medium tracking-[0.12em] uppercase text-center"
              autoFocus
            />
            {error ? (
              <p className="text-[12px] text-[var(--red-text)] mt-2" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </form>
      ) : step === "PENDING" ? (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[var(--amber-fill)] text-[var(--amber-text)] border border-[var(--amber-border)] flex items-center justify-center shrink-0">
            <Clock size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-[13px] text-[var(--ink-2)] leading-relaxed">
            Bạn đã gửi yêu cầu tham gia nhóm{" "}
            <strong className="font-semibold text-[var(--ink-1)]">
              {foundClass?.name}
            </strong>
            . Vui lòng chờ quản trị viên phê duyệt.
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--green-border)] flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-[13px] text-[var(--ink-2)] leading-relaxed">
            Chào mừng bạn đến với nhóm{" "}
            <strong className="font-semibold text-[var(--ink-1)]">
              {foundClass?.name}
            </strong>
            .
          </p>
        </div>
      )}
    </Modal>
  );
};
