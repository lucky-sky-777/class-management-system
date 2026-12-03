import React, { useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { Modal } from "@shared/components/ui/Modal";
import type { JoinClassResult } from "@features/home/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button } from "@shared/components/Button";

interface JoinClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCode?: string;
}

export const JoinClassModal = ({
  isOpen,
  onClose,
  onSuccess,
  initialCode = "",
}: JoinClassModalProps) => {
  const { joinClassMutation } = useHome();
  const [step, setStep] = useState<"INPUT" | "PENDING" | "SUCCESS">("INPUT");
  const [code, setCode] = useState(initialCode);
  const [prevSyncKey, setPrevSyncKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [foundClass, setFoundClass] = useState<JoinClassResult | null>(null);

  const showToast = useToastStore((state) => state.showToast);

  const syncKey = `${isOpen}-${initialCode}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen && initialCode) {
      setCode(initialCode.toUpperCase());
    }
  }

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
        (result as { data?: JoinClassResult })?.data ||
        (result as JoinClassResult);

      const parsedClass: JoinClassResult = classData || {
        name: `Mã: ${code}`,
      };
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
        }, 1400);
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
    <Modal isOpen={isOpen} onClose={handleClose} title="Tham gia lớp học" size="sm">
      {step === "INPUT" && (
        <form onSubmit={handleJoin} className="space-y-4">
          <p className="text-sm text-[var(--ink-2)]">
            Nhập mã lớp học được giáo viên cung cấp để tham gia.
          </p>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="join-class-code" className="input-label">
              Mã lớp học
            </label>
            <div className="input-field">
              <input
                id="join-class-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setError("");
                }}
                placeholder="VD: MATH101…"
                spellCheck={false}
                autoComplete="off"
                className="font-mono font-semibold text-center tracking-widest uppercase"
              />
            </div>
            {error && (
              <p className="text-[var(--red-text)] text-xs font-medium mt-0.5">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!code.trim()}
              isLoading={loading}
            >
              {loading ? "Đang kiểm tra…" : "Tham gia"}
            </Button>
          </div>
        </form>
      )}

      {step === "PENDING" && (
        <div className="text-center py-2 space-y-3">
          <div className="w-11 h-11 bg-[var(--amber-fill)] border border-[var(--amber-border)] text-[var(--amber-text)] rounded-full flex items-center justify-center mx-auto">
            <Clock size={22} aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[var(--ink-1)]">
            Đã gửi yêu cầu
          </h3>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            Bạn đã yêu cầu tham gia lớp{" "}
            <strong className="text-[var(--ink-1)]">{foundClass?.name}</strong>.
            Vui lòng chờ giáo viên duyệt.
          </p>
          <Button variant="secondary" onClick={handleClose} className="w-full mt-2">
            Đóng
          </Button>
        </div>
      )}

      {step === "SUCCESS" && (
        <div className="text-center py-2 space-y-3">
          <div className="w-11 h-11 bg-[var(--green-fill)] border border-[var(--green-border)] text-[var(--green-text)] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={22} aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[var(--ink-1)]">
            Tham gia thành công!
          </h3>
          <p className="text-sm text-[var(--ink-2)]">
            Chào mừng bạn đến với lớp{" "}
            <strong className="text-[var(--ink-1)]">{foundClass?.name}</strong>.
          </p>
        </div>
      )}
    </Modal>
  );
};
