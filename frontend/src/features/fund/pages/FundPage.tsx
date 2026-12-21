import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@/components/lg";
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
  ConfirmModal,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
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

  const incomeCount = useMemo(
    () => funds.filter((f) => f.type === "INCOME").length,
    [funds],
  );
  const expenseCount = useMemo(
    () => funds.filter((f) => f.type === "EXPENSE").length,
    [funds],
  );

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
      { id: "INCOME", label: "Khoản thu", count: incomeCount },
      { id: "EXPENSE", label: "Khoản chi", count: expenseCount },
    ],
    [incomeCount, expenseCount],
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
    <div className="space-y-5">
      <PageHeader
        headingAs="h2"
        title="Quỹ lớp"
        description="Quản lý thu chi, thanh toán qua mã QR và duyệt minh chứng minh bạch."
        actions={
          <>
            {bankConfig && (
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsQrOpen(true)}
                leftIcon={<Icons.QrCode size={15} />}
              >
                Mã QR lớp
              </Button>
            )}

            {isAdminOrOwner && (
              <>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsBankConfigOpen(true)}
                  leftIcon={<Icons.Bank size={15} />}
                >
                  <span className="hidden sm:inline">Cài đặt ngân hàng</span>
                  <span className="sm:hidden">Ngân hàng</span>
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setIsFormOpen(true)}
                  leftIcon={<Icons.Plus size={15} />}
                >
                  {activeTab === "INCOME" ? "Tạo khoản thu" : "Tạo khoản chi"}
                </Button>
              </>
            )}
          </>
        }
      />

      <FundSummaryCards summary={summary} />

      <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
        <div className="flex flex-col justify-between gap-3 border-b border-hairline px-4 pt-2 sm:flex-row sm:items-center sm:pt-0">
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Loại giao dịch quỹ"
            className="border-b-0"
          />

          <div className="w-full pb-3 sm:w-64 sm:py-2">
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu…"
                  : "Tìm kiếm khoản chi…"
              }
              aria-label="Tìm kiếm giao dịch quỹ"
              leftIcon={<Icons.Search size={15} />}
            />
          </div>
        </div>

        {filteredFunds.length === 0 ? (
          <EmptyState
            icon={<Icons.Inbox size={22} />}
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
                    <span className="sr-only">Thao tác</span>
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
      </div>

      {filteredFunds.length > 0 && (
        <p className="px-0.5 text-ui-caption tabular-nums text-ink-3">
          Hiển thị {filteredFunds.length} giao dịch
        </p>
      )}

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
            <strong className="font-medium text-ink">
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
