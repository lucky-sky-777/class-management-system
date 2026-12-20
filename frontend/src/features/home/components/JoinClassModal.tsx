// src/features/home/components/JoinClassModal.tsx
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useHome } from "@features/home/hooks/useHome";
import type { JoinClassResult } from "@features/home/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { KeyRound, Clock, CheckCircle2 } from "lucide-react";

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

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep("INPUT");
      setCode("");
      setError("");
      setFoundClass(null);
    }, 300);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError("");

    try {
      const result = await joinClassMutation(code);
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

      console.log("DEBUG_STATUS:", { isPending, isAlreadyJoined, parsedClass });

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
      const rawMessage =
        apiError.message || apiError.response?.data?.message || "";
      const lowerMsg = rawMessage.toLowerCase();

      console.log("DEBUG_ERROR_MESSAGE:", lowerMsg);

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

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={handleClose}
    >
      <div
        className="bg-[var(--bg-surface)] w-full max-w-sm rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* BƯỚC 1: NHẬP MÃ */}
        {step === "INPUT" && (
          <>
            <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
                <KeyRound size={20} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
                  Tham gia lớp học
                </h3>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  Nhập mã lớp do trưởng nhóm cung cấp
                </p>
              </div>
            </div>

            <form onSubmit={handleJoin}>
              <div className="px-6 py-4">
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Mã lớp học *
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder="MÃ LỚP CỦA BẠN"
                  className="w-full px-4 py-3 text-base font-mono font-bold text-center tracking-widest uppercase !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] placeholder:font-sans placeholder:normal-case placeholder:font-medium placeholder:tracking-normal placeholder:text-sm placeholder:text-[var(--ink-3)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                  autoFocus
                />
                {error && (
                  <p className="text-[var(--red-text)] text-xs font-semibold mt-2 text-center">
                    {error}
                  </p>
                )}
              </div>

              <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={loading || !code.trim()}
                  className="w-full py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? "Đang kiểm tra..." : "Tham gia"}
                </button>
              </div>
            </form>
          </>
        )}

        {/* BƯỚC 2: CHỜ DUYỆT */}
        {step === "PENDING" && (
          <>
            <div className="p-6 pb-5 bg-gradient-to-b from-[var(--amber)]/15 via-[var(--amber)]/5 to-transparent">
              <div className="w-12 h-12 rounded-2xl bg-[var(--amber-fill)] text-[var(--amber-text)] border border-[var(--ink-1)]/15 flex items-center justify-center mb-4">
                <Clock size={22} />
              </div>
              <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
                Đã gửi yêu cầu
              </h3>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Bạn đã yêu cầu tham gia lớp{" "}
                <strong className="text-[var(--ink-1)]">
                  {foundClass?.name}
                </strong>
                . Vui lòng chờ trưởng nhóm phê duyệt.
              </p>
            </div>
            <div className="px-6 pb-6 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
              >
                Đóng
              </button>
            </div>
          </>
        )}

        {/* BƯỚC 3: THÀNH CÔNG */}
        {step === "SUCCESS" && (
          <div className="p-6 bg-gradient-to-b from-[var(--green)]/15 via-[var(--green)]/5 to-transparent">
            <div className="w-12 h-12 rounded-2xl bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--ink-1)]/15 flex items-center justify-center mb-4">
              <CheckCircle2 size={22} />
            </div>
            <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
              Tham gia thành công!
            </h3>
            <p className="text-xs text-[var(--ink-2)] leading-relaxed">
              Chào mừng bạn đến với lớp{" "}
              <strong className="text-[var(--ink-1)]">
                {foundClass?.name}
              </strong>
              .
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
