import { useState, useEffect, useCallback } from "react";
import type { ID } from "@shared/utils/common";
import { leaveAPI } from "../api";
import type { LeaveRequest, CreateLeaveRequestDTO } from "../types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const useLeaveInternal = (classId: ID) => {
  const showToast = useToastStore((state) => state.showToast);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaves = useCallback(async () => {
    if (!classId) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await leaveAPI.getLeavesByClass(classId);
      if (response.success) {
        setLeaves(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể kết nối đến máy chủ.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

  const submitLeave = async (
    data: Omit<CreateLeaveRequestDTO, "classId">,
  ): Promise<{ success: boolean; message?: string }> => {
    setIsSubmitting(true);
    try {
      // Parse YYYY-MM-DD in local timezone to avoid UTC offset shift
      const fromDate = new Date(`${data.from}T00:00:00`);
      const toDate = new Date(`${data.to}T23:59:59.999`);

      const payload: CreateLeaveRequestDTO = {
        ...data,
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
      };

      const response = await leaveAPI.createLeave(classId, payload);
      if (response.success) {
        showToast("Đã gửi đơn xin nghỉ phép.", ToastType.SUCCESS);
        await fetchLeaves();
        return { success: true };
      }
      return { success: false, message: response.message };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Lỗi khi gửi đơn xin nghỉ.";
      return { success: false, message };
    } finally {
      setIsSubmitting(false);
    }
  };

  const approveLeave = async (requestId: ID) => {
    try {
      const res = await leaveAPI.approveLeave(classId, requestId);
      if (res.success) {
        showToast("Đã phê duyệt đơn xin nghỉ.", ToastType.SUCCESS);
        await fetchLeaves();
        return true;
      }
      setError(res.message);
      return false;
    } catch {
      setError("Lỗi khi duyệt đơn.");
      return false;
    }
  };

  const rejectLeave = async (requestId: ID) => {
    try {
      const res = await leaveAPI.rejectLeave(classId, requestId);
      if (res.success) {
        showToast("Đã từ chối đơn xin nghỉ.", ToastType.INFO);
        await fetchLeaves();
        return true;
      }
      setError(res.message);
      return false;
    } catch {
      setError("Lỗi khi từ chối đơn.");
      return false;
    }
  };

  const cancelLeave = async (requestId: ID) => {
    try {
      const res = await leaveAPI.cancelLeave(classId, requestId);
      if (res.success) {
        showToast("Đã hủy đơn xin nghỉ.", ToastType.INFO);
        await fetchLeaves();
        return true;
      }
      setError(res.message);
      return false;
    } catch {
      setError("Lỗi khi hủy đơn.");
      return false;
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  return {
    leaves,
    isLoading,
    isSubmitting,
    error,
    fetchLeaves,
    submitLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
  };
};
