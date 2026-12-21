import { useState, useEffect, useCallback } from "react";
import type { ID } from "@shared/utils/common";
import { fundAPI } from "../api";
import type {
  FundResponseDto,
  FundSummaryResponseDto,
  CreateFundRequestDto,
  BankConfig,
} from "../types";
import { useToastStore } from "@app/store/useToastStore";
import { ToastType } from "@shared/domain/enums";

export const useFundInternal = (classId: ID) => {
  const [summary, setSummary] = useState<FundSummaryResponseDto | null>(null);
  const [funds, setFunds] = useState<FundResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bankConfig, setBankConfig] = useState<BankConfig | null>(() => {
    try {
      const saved = localStorage.getItem(`class_${classId}_bank_config`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const updateBankConfig = useCallback(
    async (config: BankConfig) => {
      try {
        const res = await fundAPI.updatePaymentAccount(classId, {
          bank_code: config.bank_code,
          number: config.account_number,
          name: config.account_name,
        });
        if (res.success === false) {
          setError("Cập nhật thông tin tài khoản thất bại.");
          return;
        }
        setBankConfig(config);
        try {
          localStorage.setItem(
            `class_${classId}_bank_config`,
            JSON.stringify(config),
          );
        } catch {
          // ignore storage quota errors
        }
        useToastStore.getState().showToast("Cập nhật thông tin tài khoản thành công.", ToastType.SUCCESS);
      } catch (err) {
        setError("Lỗi kết nối khi cập nhật thông tin tài khoản.");
        console.error("Failed to update payment account:", err);
      }
    },
    [classId],
  );

  const fetchData = useCallback(async () => {
    if (!classId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [summaryRes, fundsRes] = await Promise.all([
        fundAPI.getFundSummary(classId),
        fundAPI.getFunds(classId),
      ]);

      if (summaryRes.success && fundsRes.success) {
        setSummary(summaryRes.data);
        setFunds(fundsRes.data);
      } else {
        setError(
          summaryRes.message ||
            fundsRes.message ||
            "Lỗi khi lấy dữ liệu quỹ lớp.",
        );
      }
    } catch {
      setError("Lỗi kết nối khi tải dữ liệu quỹ lớp.");
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

  const createFund = useCallback(
    async (data: CreateFundRequestDto) => {
      setIsLoading(true);
      try {
        const response = await fundAPI.createFund(classId, data);
        if (response.success) {
          await fetchData();
          useToastStore.getState().showToast("Tạo giao dịch thành công.", ToastType.SUCCESS);
          return true;
        }
        setError(response.message);
        return false;
      } catch {
        setError("Lỗi kết nối khi tạo giao dịch.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [classId, fetchData],
  );

  const deleteFund = useCallback(
    async (fundId: ID) => {
      setIsLoading(true);
      try {
        const response = await fundAPI.deleteFund(classId, fundId);
        if (response.success) {
          await fetchData();
          useToastStore.getState().showToast("Xóa giao dịch thành công.", ToastType.SUCCESS);
          return true;
        }
        setError(response.message);
        return false;
      } catch {
        setError("Lỗi kết nối khi xóa giao dịch.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [classId, fetchData],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (error) {
      useToastStore.getState().showToast(error, ToastType.ERROR);
    }
  }, [error]);

  return {
    summary,
    funds,
    isLoading,
    error,
    refresh: fetchData,
    createFund,
    deleteFund,
    bankConfig,
    updateBankConfig,
  };
};
