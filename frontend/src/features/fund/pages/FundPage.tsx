import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { useFund, useFundPayment } from "../hooks/useFund";
import { FundFormModal } from "../components/FundFormModal";
import { BankConfigModal } from "../components/BankConfigModal";
import { BankQrModal } from "../components/BankQrModal";
import { SubmitPaymentModal } from "../components/SubmitPaymentModal";
import { FundPaymentList } from "../components/FundPaymentList";
import { FundSummaryCards } from "../components/FundSummaryCards";
import { FundTransactionRow } from "../components/FundTransactionRow";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import {
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
  SearchInput,
  SectionHeader,
  Tabs,
  type TabItem,
} from "@shared/components/ui";
import type { ID } from "@shared/utils/common";
import type { FundResponseDto } from "../types";

export const FundPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const numericClassId = Number(classId);

  const {
    summary,
    funds,
    isLoading,
    error,
    refresh,
    createFund,
    deleteFund,
    bankConfig,
    updateBankConfig,
  } = useFund(numericClassId);

  const { user } = useAuth();
  const { members, myRole } = useMembers(classId || "", user?.id);
  const { payments, fetchPayments } = useFundPayment(numericClassId);

  const isAdminOrOwner = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  useEffect(() => {
    const incomeFunds = funds.filter((f) => f.type === "INCOME");
    if (incomeFunds.length === 0) return;
    incomeFunds.forEach((fund) => {
      fetchPayments(fund.id);
    });
  }, [funds, fetchPayments]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isBankConfigOpen, setIsBankConfigOpen] = useState(false);
  const [submitPaymentFund, setSubmitPaymentFund] =
    useState<FundResponseDto | null>(null);
  const [viewPaymentsFund, setViewPaymentsFund] =
    useState<FundResponseDto | null>(null);
  const [confirmDeleteFund, setConfirmDeleteFund] =
    useState<FundResponseDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"INCOME" | "EXPENSE">("INCOME");

  const memberNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) {
      map.set(
        String(m.userId),
        m.displayName || m.username || `Thành viên #${m.userId}`,
      );
    }
    return map;
  }, [members]);

  const getUserName = useCallback(
    (userId: ID) => memberNameMap.get(String(userId)) || `Thành viên #${userId}`,
    [memberNameMap],
  );

  const handlePaymentChanged = useCallback(
    (fundId: ID) => {
      fetchPayments(fundId);
      refresh();
    },
    [fetchPayments, refresh],
  );

  const handleViewPayments = useCallback((fund: FundResponseDto) => {
    setViewPaymentsFund(fund);
  }, []);

  const handleSubmitPayment = useCallback((fund: FundResponseDto) => {
    setSubmitPaymentFund(fund);
  }, []);

  const handleRequestDelete = useCallback(
    (fundId: ID) => {
      const target = funds.find((f) => String(f.id) === String(fundId)) || null;
      setConfirmDeleteFund(target);
    },
    [funds],
  );

  const handleConfirmDelete = async () => {
    if (!confirmDeleteFund) return;
    setIsDeleting(true);
    try {
      await deleteFund(confirmDeleteFund.id);
      setConfirmDeleteFund(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredFunds = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return funds.filter((fund) => {
      if (fund.type !== activeTab) return false;
      if (!q) return true;
      return (
        fund.title.toLowerCase().includes(q) ||
        Boolean(fund.description?.toLowerCase().includes(q))
      );
    });
  }, [funds, searchTerm, activeTab]);

  const tabs: TabItem<"INCOME" | "EXPENSE">[] = useMemo(
    () => [
      {
        id: "INCOME",
        label: "Khoản thu",
        count: funds.filter((f) => f.type === "INCOME").length,
      },
      {
        id: "EXPENSE",
        label: "Khoản chi",
        count: funds.filter((f) => f.type === "EXPENSE").length,
      },
    ],
    [funds],
  );

  if (isLoading && !summary && funds.length === 0) {
    return <LoadingState size="lg" label="Đang tải thông tin quỹ lớp…" />;
  }

  if (error && !summary) {
    return (
      <div className="mx-auto max-w-md py-16">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Quỹ lớp"
        description="Quản lý thu chi, minh chứng chuyển khoản và minh bạch tài chính lớp học."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {bankConfig && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsQrOpen(true)}
                leftIcon={<Icons.QrCode size={15} />}
              >
                Mã QR
              </Button>
            )}
            {isAdminOrOwner && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBankConfigOpen(true)}
                  leftIcon={<Icons.Bank size={15} />}
                >
                  <span className="hidden sm:inline">Ngân hàng</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsFormOpen(true)}
                  leftIcon={<Icons.Plus size={15} />}
                >
                  {activeTab === "INCOME" ? "Tạo khoản thu" : "Tạo khoản chi"}
                </Button>
              </>
            )}
          </div>
        }
      />

      <FundSummaryCards summary={summary} />

      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            variant="underline"
            ariaLabel="Loại giao dịch quỹ"
          />

          <div className="w-full md:w-72">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu…"
                  : "Tìm kiếm khoản chi…"
              }
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          {filteredFunds.length === 0 ? (
            <EmptyState
              icon={<Icons.Inbox size={20} />}
              title="Không tìm thấy giao dịch nào"
              description={
                searchTerm
                  ? "Hãy thử thay đổi từ khóa tìm kiếm."
                  : `Chưa có ${activeTab === "INCOME" ? "khoản thu" : "khoản chi"} nào được tạo.`
              }
            />
          ) : (
            <div className="lg-table__scroll">
              <table className="lg-table">
                <thead>
                  <tr>
                    <th scope="col">Giao dịch</th>
                    <th scope="col" data-align="end">
                      Số tiền
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Người tạo
                    </th>
                    <th scope="col" data-align="end">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFunds.map((fund) => {
                    const fundPayments = payments[fund.id] || [];
                    const myPayments = fundPayments.filter(
                      (p) => String(p.creator_user_id) === String(user?.id),
                    );
                    const latestPayment =
                      myPayments.length > 0
                        ? myPayments.reduce(
                            (latest, current) =>
                              Number(current.id) > Number(latest.id)
                                ? current
                                : latest,
                            myPayments[0],
                          )
                        : undefined;

                    return (
                      <FundTransactionRow
                        key={fund.id}
                        fund={fund}
                        latestPayment={latestPayment}
                        creatorName={getUserName(fund.creator_user_id)}
                        isAdminOrOwner={isAdminOrOwner}
                        onViewPayments={handleViewPayments}
                        onSubmitPayment={handleSubmitPayment}
                        onDelete={handleRequestDelete}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {filteredFunds.length > 0 && (
          <p className="px-1 text-xs tabular-nums text-ink-2">
            Hiển thị {filteredFunds.length} giao dịch
          </p>
        )}
      </div>

      <FundFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={createFund}
        defaultType={activeTab}
      />

      <BankQrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        bankConfig={bankConfig}
      />

      {isAdminOrOwner && (
        <BankConfigModal
          isOpen={isBankConfigOpen}
          onClose={() => setIsBankConfigOpen(false)}
          initialConfig={bankConfig}
          onSave={updateBankConfig}
        />
      )}

      {submitPaymentFund && (
        <SubmitPaymentModal
          isOpen={true}
          onClose={() => setSubmitPaymentFund(null)}
          fundId={submitPaymentFund.id}
          classId={numericClassId}
          fundTitle={submitPaymentFund.title}
          fundDescription={submitPaymentFund.description || ""}
          fundAmount={submitPaymentFund.amount}
          qrCodeUrl={submitPaymentFund.qr_code_url}
          onSubmitted={() => handlePaymentChanged(submitPaymentFund.id)}
        />
      )}

      {viewPaymentsFund && (
        <FundPaymentList
          isOpen={true}
          onClose={() => setViewPaymentsFund(null)}
          fundId={viewPaymentsFund.id}
          classId={numericClassId}
          fundTitle={viewPaymentsFund.title}
          fundDescription={viewPaymentsFund.description || ""}
          isAdminOrOwner={isAdminOrOwner}
          onPaymentUpdated={() => handlePaymentChanged(viewPaymentsFund.id)}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDeleteFund)}
        onClose={() => !isDeleting && setConfirmDeleteFund(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        variant="danger"
        title="Xóa giao dịch quỹ?"
        description={
          <>
            Bạn có chắc chắn muốn xóa giao dịch{" "}
            <strong className="font-semibold text-ink">
              “{confirmDeleteFund?.title}”
            </strong>{" "}
            không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xóa giao dịch"
      />
    </div>
  );
};
