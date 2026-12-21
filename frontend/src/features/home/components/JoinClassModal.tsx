import React, { useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import type { JoinClassResult } from "@features/home/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input } from "@shared/components/ui/Input";

interface JoinClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const JoinClassForm: React.FC<Omit<JoinClassModalProps, "isOpen">> = ({
  onClose,
  onSuccess,
}) => {
  const { joinClassMutation } = useHome();
  const [step, setStep] = useState<"INPUT" | "PENDING" | "SUCCESS">("INPUT");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [foundClass, setFoundClass] = useState<JoinClassResult | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  const handleJoin = async (e?: React.FormEvent) => {
    e?.preventDefault();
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

      if (isPending) {
        setStep("PENDING");
      } else if (isAlreadyJoined) {
        setStep("SUCCESS");
        showToast("Bạn đã là thành viên của lớp học này.", ToastType.INFO);
        window.setTimeout(() => {
          onSuccess();
          onClose();
        }, 1000);
      } else {
        setStep("SUCCESS");
        showToast("Đã tham gia lớp học thành công.", ToastType.SUCCESS);
        window.setTimeout(() => {
          onSuccess();
          onClose();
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
        vietnameseMessage = "Mã lớp học không tồn tại.";
      } else if (
        lowerMsg.includes("already") ||
        lowerMsg.includes("joined") ||
        lowerMsg.includes("user exists")
      ) {
        vietnameseMessage = "Bạn đã là thành viên của lớp học này.";
      } else if (
        status === 409 ||
        lowerMsg.includes("request exists") ||
        lowerMsg.includes("pending")
      ) {
        setStep("PENDING");
        vietnameseMessage = "Bạn đã gửi yêu cầu tham gia lớp này trước đó.";
        showToast(vietnameseMessage, ToastType.INFO);
        return;
      }

      showToast(vietnameseMessage, ToastType.ERROR);
      setError(vietnameseMessage);
    } finally {
      setLoading(false);
    }
  };

  if (step === "PENDING") {
    return (
      <Modal
        isOpen
        onClose={onClose}
        size="sm"
        title="Đã gửi yêu cầu"
        footer={
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>
        }
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[var(--amber-fill)] text-[var(--amber-text)] flex items-center justify-center shrink-0">
            <Clock size={18} aria-hidden="true" />
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-6">
            Bạn đã gửi yêu cầu tham gia lớp{" "}
            <strong className="font-medium text-[var(--ink-1)]">
              {foundClass?.name}
            </strong>
            . Vui lòng chờ trưởng nhóm phê duyệt.
          </p>
        </div>
      </Modal>
    );
  }

  if (step === "SUCCESS") {
    return (
      <Modal isOpen onClose={onClose} size="sm" title="Tham gia thành công">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[var(--green-fill)] text-[var(--green-text)] flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} aria-hidden="true" />
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-6">
            Chào mừng bạn đến với lớp{" "}
            <strong className="font-medium text-[var(--ink-1)]">
              {foundClass?.name}
            </strong>
            .
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title="Tham gia lớp học"
      description="Nhập mã lớp do trưởng nhóm cung cấp"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => void handleJoin()}
            disabled={loading || !code.trim()}
            isLoading={loading}
          >
            {loading ? "Đang kiểm tra…" : "Tham gia"}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleJoin(e)}>
        <Input
          label="Mã lớp học *"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError("");
          }}
          placeholder="VD: AB12CD"
          error={error || undefined}
          className="font-mono font-medium text-center tracking-widest uppercase placeholder:font-sans placeholder:normal-case placeholder:tracking-normal"
          autoFocus
        />
      </form>
    </Modal>
  );
};

export const JoinClassModal: React.FC<JoinClassModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  if (!isOpen) return null;
  return <JoinClassForm onClose={onClose} onSuccess={onSuccess} />;
};
