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
  const showToast = useToastStore((s) => s.showToast);
  const [summary, setSummary] = useState<FundSummaryResponseDto | null>(null);
  const [funds, setFunds] = useState<FundResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bankConfig, setBankConfig] = useState<BankConfig | null>(() => {
    try {
      const saved = localStorage.getItem(`class_${classId}_bank_config`);
      return saved ? (JSON.parse(saved) as BankConfig) : null;
    } catch {
      return null;
    }
  });

  const updateBankConfig = useCallback(
    async (config: BankConfig) => {
      setBankConfig(config);
      try {
        const res = await fundAPI.updatePaymentAccount(classId, {
          bank_code: config.bank_code,
          number: config.account_number,
          name: config.account_name,
        });
        if (!res.success) {
          setError("Cập nhật thông tin tài khoản thất bại");
          showToast("Cập nhật thông tin tài khoản thất bại", ToastType.ERROR);
          return;
        }
        showToast("Cập nhật thông tin tài khoản thành công", ToastType.SUCCESS);
      } catch {
        setError("Lỗi kết nối khi cập nhật thông tin tài khoản");
        showToast("Lỗi kết nối khi cập nhật thông tin tài khoản", ToastType.ERROR);
      }
    },
    [classId, showToast],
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
        const msg = summaryRes.message || fundsRes.message || "Lỗi khi lấy dữ liệu quỹ lớp";
        setError(msg);
      }
    } catch {
      setError("Lỗi kết nối khi tải dữ liệu quỹ lớp");
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

  const createFund = async (data: CreateFundRequestDto) => {
    setIsLoading(true);
    try {
      const response = await fundAPI.createFund(classId, data);
      if (response.success) {
        await fetchData();
        showToast("Tạo giao dịch thành công", ToastType.SUCCESS);
        return true;
      }
      setError(response.message);
      showToast(response.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi tạo giao dịch");
      showToast("Lỗi kết nối khi tạo giao dịch", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFund = async (fundId: ID) => {
    setIsLoading(true);
    try {
      const response = await fundAPI.deleteFund(classId, fundId);
      if (response.success) {
        await fetchData();
        showToast("Xóa giao dịch thành công", ToastType.SUCCESS);
        return true;
      }
      setError(response.message);
      showToast(response.message, ToastType.ERROR);
      return false;
    } catch {
      setError("Lỗi kết nối khi xóa giao dịch");
      showToast("Lỗi kết nối khi xóa giao dịch", ToastType.ERROR);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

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
