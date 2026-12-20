import { useEffect } from "react";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";
import { useToast } from "@/components/lg";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();
  const pushToast = useToast();

  useEffect(() => {
    if (!isOpen || !message) return;

    const tone =
      type === ToastType.SUCCESS
        ? "success"
        : type === ToastType.ERROR
          ? "danger"
          : type === ToastType.WARNING
            ? "warning"
            : "info";

    pushToast({ title: message, tone });
    hideToast();
  }, [isOpen, message, type, pushToast, hideToast]);

  return null;
};
