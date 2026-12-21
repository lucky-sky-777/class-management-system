import React, { useState, useMemo, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Building2, Inbox, Plus, Search } from "lucide-react";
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
import { Button } from "@shared/components/ui/Button";
import { SegmentedTabs } from "@shared/components/ui/Tabs";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingPanel } from "@shared/components/ui/States";
import type { ID } from "@shared/utils/common";

type FundTab = "INCOME" | "EXPENSE";

export const FundPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const numericClassId = Number(classId);

  const {
    summary,
    funds,
    isLoading,
    error,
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
    if (funds.length > 0) {
      funds.forEach((fund) => {
        if (fund.type === "INCOME") {
          fetchPayments(fund.id);
        }
      });
    }
  }, [funds, fetchPayments]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isBankConfigOpen, setIsBankConfigOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<ID | null>(null);
  const [submitPaymentFundId, setSubmitPaymentFundId] = useState<ID | null>(
    null,
  );
  const [viewPaymentsFundId, setViewPaymentsFundId] = useState<ID | null>(null);
  const [selectedFundTitle, setSelectedFundTitle] = useState("");
  const [selectedFundDescription, setSelectedFundDescription] = useState("");
  const [selectedFundAmount, setSelectedFundAmount] = useState(0);
  const [selectedFundQrUrl, setSelectedFundQrUrl] = useState<
    string | undefined
  >(undefined);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<FundTab>("INCOME");

  const getUserName = (userId: ID) => {
    const member = members.find((m) => String(m.userId) === String(userId));
    return member?.displayName || member?.username || `Thành viên #${userId}`;
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteId == null) return;
    await deleteFund(pendingDeleteId);
    setPendingDeleteId(null);
  };

  const filteredFunds = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return funds.filter((fund) => {
      const matchesSearch =
        fund.title.toLowerCase().includes(q) ||
        (fund.description && fund.description.toLowerCase().includes(q));
      return matchesSearch && fund.type === activeTab;
    });
  }, [funds, searchTerm, activeTab]);

  if (isLoading && !summary && funds.length === 0) {
    return <LoadingPanel label="Đang tải thông tin quỹ…" />;
  }

  if (error && !summary) {
    return <ErrorState description={error} />;
  }

  return (
    <div className="space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
            Quỹ lớp
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Quản lý thu chi và minh bạch tài chính trong lớp học
          </p>
        </div>

        <SegmentedTabs<FundTab>
          ariaLabel="Loại giao dịch quỹ"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "INCOME", label: "Khoản thu" },
            { id: "EXPENSE", label: "Khoản chi" },
          ]}
        />
      </div>

      <FundSummaryCards summary={summary} />

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu"
                  : "Tìm kiếm khoản chi"
              }
              placeholder={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu…"
                  : "Tìm kiếm khoản chi…"
              }
              className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--rule-md)] focus:border-[var(--primary-text)] text-base sm:text-sm rounded-full pl-9 pr-4 outline-none text-[var(--ink-1)] placeholder:text-[var(--ink-4)] transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isAdminOrOwner ? (
            <div className="flex items-center gap-2 shrink-0">
              {activeTab === "INCOME" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsBankConfigOpen(true)}
                >
                  <Building2 size={14} aria-hidden="true" />
                  <span>Cài đặt ngân hàng</span>
                </Button>
              ) : null}
              <Button
                variant="accent"
                size="sm"
                onClick={() => setIsFormOpen(true)}
              >
                <Plus size={14} aria-hidden="true" />
                <span>
                  {activeTab === "INCOME" ? "Tạo khoản thu" : "Tạo khoản chi"}
                </span>
              </Button>
            </div>
          ) : null}
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl overflow-hidden">
          {filteredFunds.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Inbox size={20} aria-hidden="true" />}
                title="Không tìm thấy giao dịch nào"
                description="Hãy thử thay đổi từ khóa tìm kiếm hoặc tạo giao dịch mới."
                className="border-0 py-10"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-surface-2)]/60 text-[var(--ink-3)] text-xs font-medium border-b border-[var(--rule)]">
                    <th className="px-5 py-3">Giao dịch / Nội dung</th>
                    <th className="px-5 py-3 text-right">Số tiền</th>
                    <th className="px-5 py-3 hidden md:table-cell">
                      Người tạo
                    </th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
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
                        onViewPayments={(f) => {
                          setViewPaymentsFundId(f.id);
                          setSelectedFundTitle(f.title);
                          setSelectedFundDescription(f.description || "");
                        }}
                        onSubmitPayment={(f) => {
                          setSubmitPaymentFundId(f.id);
                          setSelectedFundTitle(f.title);
                          setSelectedFundDescription(f.description || "");
                          setSelectedFundAmount(f.amount);
                          setSelectedFundQrUrl(f.qr_code_url);
                        }}
                        onDelete={(id) => setPendingDeleteId(id)}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filteredFunds.length > 0 ? (
          <p className="text-xs text-[var(--ink-3)] tabular-nums px-1">
            Hiển thị {filteredFunds.length} giao dịch
          </p>
        ) : null}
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

      {isAdminOrOwner ? (
        <BankConfigModal
          isOpen={isBankConfigOpen}
          onClose={() => setIsBankConfigOpen(false)}
          initialConfig={bankConfig}
          onSave={updateBankConfig}
        />
      ) : null}

      {submitPaymentFundId ? (
        <SubmitPaymentModal
          isOpen
          onClose={() => setSubmitPaymentFundId(null)}
          fundId={submitPaymentFundId}
          classId={numericClassId}
          fundTitle={selectedFundTitle}
          fundDescription={selectedFundDescription}
          fundAmount={selectedFundAmount}
          qrCodeUrl={selectedFundQrUrl}
        />
      ) : null}

      {viewPaymentsFundId ? (
        <FundPaymentList
          isOpen
          onClose={() => setViewPaymentsFundId(null)}
          fundId={viewPaymentsFundId}
          classId={numericClassId}
          fundTitle={selectedFundTitle}
          fundDescription={selectedFundDescription}
          isAdminOrOwner={isAdminOrOwner}
        />
      ) : null}

      <ConfirmDialog
        isOpen={pendingDeleteId != null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Xóa giao dịch"
        description="Bạn có chắc chắn muốn xóa giao dịch này? Thao tác không thể hoàn tác."
        confirmLabel="Xóa giao dịch"
      />
    </div>
  );
};
