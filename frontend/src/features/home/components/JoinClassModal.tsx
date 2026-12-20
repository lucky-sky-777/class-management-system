import React, { useEffect, useRef, useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import type { JoinClassResult } from "@features/home/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button, FormField, Input, Modal } from "@shared/components/ui";

interface JoinClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const JoinClassModal: React.FC<JoinClassModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { joinClassMutation } = useHome();
  const showToast = useToastStore((state) => state.showToast);

  const [step, setStep] = useState<"INPUT" | "PENDING" | "SUCCESS">("INPUT");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [foundClass, setFoundClass] = useState<JoinClassResult | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const resetState = () => {
    setStep("INPUT");
    setCode("");
    setError("");
    setFoundClass(null);
  };

  const handleClose = () => {
    if (loading) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    onClose();
    resetState();
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    setError("");

    try {
      const result = await joinClassMutation(trimmed);
      const classData =
        (result as { data?: JoinClassResult })?.data ||
        (result as JoinClassResult);
      const parsedClass: JoinClassResult = classData || { name: `Mã: ${trimmed}` };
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
        showToast("Bạn đã là thành viên của lớp học này.", ToastType.INFO);
        closeTimerRef.current = setTimeout(() => {
          onSuccess();
          onClose();
          resetState();
        }, 1000);
      } else {
        setStep("SUCCESS");
        showToast("Đã tham gia lớp học thành công.", ToastType.SUCCESS);
        closeTimerRef.current = setTimeout(() => {
          onSuccess();
          onClose();
          resetState();
        }, 1200);
      }
    } catch (err: unknown) {
      const apiError = err as {
        message?: string;
        response?: { status?: number; data?: { message?: string } };
      };
      const status = apiError.response?.status;
      const lowerMsg = (
        apiError.message ||
        apiError.response?.data?.message ||
        ""
      ).toLowerCase();

      let message = "Có lỗi xảy ra, vui lòng thử lại.";
      if (lowerMsg.includes("not found") || lowerMsg.includes("404")) {
        message = "Mã lớp học không tồn tại.";
      } else if (
        lowerMsg.includes("already") ||
        lowerMsg.includes("joined") ||
        lowerMsg.includes("user exists")
      ) {
        message = "Bạn đã là thành viên của lớp học này.";
      } else if (
        status === 409 ||
        lowerMsg.includes("request exists") ||
        lowerMsg.includes("pending")
      ) {
        setStep("PENDING");
        showToast(
          "Bạn đã gửi yêu cầu tham gia lớp này trước đó.",
          ToastType.INFO,
        );
        return;
      }

      showToast(message, ToastType.ERROR);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      closeOnBackdrop={!loading}
      size="sm"
      mobileSheet
      title={
        step === "INPUT"
          ? "Tham gia lớp học"
          : step === "PENDING"
            ? "Đã gửi yêu cầu"
            : "Tham gia thành công"
      }
      subtitle={
        step === "INPUT" ? "Nhập mã lớp do trưởng nhóm cung cấp" : undefined
      }
      footer={
        step === "INPUT" ? (
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              Hủy
            </Button>
            <Button
              type="submit"
              form="join-class-form"
              variant="primary"
              isLoading={loading}
              loadingText="Đang kiểm tra…"
              disabled={!code.trim()}
            >
              Tham gia
            </Button>
          </div>
        ) : (
          <Button variant="primary" fullWidth onClick={handleClose}>
            Đóng
          </Button>
        )
      }
    >
      {step === "INPUT" && (
        <form id="join-class-form" onSubmit={handleJoin}>
          <FormField label="Mã lớp học" required error={error || undefined}>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                data-autofocus
                spellCheck={false}
                autoComplete="off"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (error) setError("");
                }}
                placeholder="VD: AB12CD…"
                hasError={Boolean(error)}
                className="font-mono font-semibold text-center tracking-widest uppercase text-base placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-sm"
              />
            )}
          </FormField>
        </form>
      )}

      {step === "PENDING" && (
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-full bg-[var(--amber-fill)] text-[var(--amber-text)] border border-[var(--amber-border)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Clock size={20} />
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            Bạn đã gửi yêu cầu tham gia lớp{" "}
            <strong className="text-[var(--ink-1)]">{foundClass?.name}</strong>.
            Vui lòng chờ trưởng nhóm phê duyệt.
          </p>
        </div>
      )}

      {step === "SUCCESS" && (
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-full bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--green-border)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            Chào mừng bạn đến với lớp{" "}
            <strong className="text-[var(--ink-1)]">{foundClass?.name}</strong>.
          </p>
        </div>
      )}
    </Modal>
  );
};
