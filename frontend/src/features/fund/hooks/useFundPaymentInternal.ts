import { useState, useCallback } from "react";
import type { ID } from "@shared/utils/common";
import { fundAPI } from "../api";
import type {
  FundPaymentResponseDto,
  CreateFundPaymentRequestDto,
} from "../types";
import { useToastStore } from "@app/store/useToastStore";
import { ToastType } from "@shared/domain/enums";

export const useFundPaymentInternal = (classId: ID) => {
  const showToast = useToastStore((s) => s.showToast);
  const [payments, setPayments] = useState<Record<ID, FundPaymentResponseDto[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(
    async (fundId: ID) => {
      if (!classId || !fundId) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await fundAPI.getFundPayments(classId, fundId);
        if (res.success) {
          setPayments((prev) => ({ ...prev, [fundId]: res.data }));
        } else {
          setError(res.message);
          showToast(res.message, ToastType.ERROR);
        }
      } catch {
        setError("Lỗi kết nối khi tải danh sách minh chứng");
        showToast("Lỗi kết nối khi tải danh sách minh chứng", ToastType.ERROR);
      } finally {
        setIsLoading(false);
      }
    },
    [classId, showToast],
  );

  const submitPayment = async (fundId: ID, data: CreateFundPaymentRequestDto) => {
    setIsLoading(true);
    try {
      const res = await fundAPI.createFundPayment(classId, fundId, data);
      if (res.success) {
        await fetchPayments(fundId);
        showToast("Nộp minh chứng thành công", ToastType.SUCCESS);
        return true;
      }
      setError(res.message);
      showToast(res.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi nộp minh chứng");
      showToast("Lỗi kết nối khi nộp minh chứng", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const approvePayment = async (fundId: ID, paymentId: ID) => {
    setIsLoading(true);
    try {
      const res = await fundAPI.approveFundPayment(classId, fundId, paymentId);
      if (res.success) {
        await fetchPayments(fundId);
        showToast("Đã duyệt minh chứng", ToastType.SUCCESS);
        return true;
      }
      setError(res.message);
      showToast(res.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi duyệt minh chứng");
      showToast("Lỗi kết nối khi duyệt minh chứng", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const rejectPayment = async (fundId: ID, paymentId: ID) => {
    setIsLoading(true);
    try {
      const res = await fundAPI.rejectFundPayment(classId, fundId, paymentId);
      if (res.success) {
        await fetchPayments(fundId);
        showToast("Đã từ chối minh chứng", ToastType.SUCCESS);
        return true;
      }
      setError(res.message);
      showToast(res.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi từ chối minh chứng");
      showToast("Lỗi kết nối khi từ chối minh chứng", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const cancelPayment = async (fundId: ID, paymentId: ID) => {
    setIsLoading(true);
    try {
      const res = await fundAPI.cancelFundPayment(classId, fundId, paymentId);
      if (res.success) {
        await fetchPayments(fundId);
        showToast("Hủy minh chứng thành công", ToastType.SUCCESS);
        return true;
      }
      setError(res.message);
      showToast(res.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi hủy minh chứng");
      showToast("Lỗi kết nối khi hủy minh chứng", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    payments,
    isLoading,
    error,
    fetchPayments,
    submitPayment,
    approvePayment,
    rejectPayment,
    cancelPayment,
  };
};
