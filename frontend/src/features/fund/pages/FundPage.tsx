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
import type { ID } from "@shared/utils/common";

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
  const [submitPaymentFundId, setSubmitPaymentFundId] = useState<ID | null>(
    null,
  );
  const [viewPaymentsFundId, setViewPaymentsFundId] = useState<ID | null>(null);
  const [selectedFundTitle, setSelectedFundTitle] = useState("");
  const [selectedFundDescription, setselectedFundDescription] = useState("");
  const [selectedFundAmount, setSelectedFundAmount] = useState(0);
  const [selectedFundQrUrl, setSelectedFundQrUrl] = useState<
    string | undefined
  >(undefined);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"INCOME" | "EXPENSE">("INCOME");

  const getUserName = (userId: ID) => {
    const member = members.find((m) => String(m.userId) === String(userId));
    return member?.displayName || member?.username || `Thành viên #${userId}`;
  };

  const handleDelete = async (fundId: ID) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa giao dịch này?")) {
      await deleteFund(fundId);
    }
  };

  const filteredFunds = useMemo(() => {
    return funds.filter((fund) => {
      const matchesSearch =
        fund.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (fund.description &&
          fund.description.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesSearch && fund.type === activeTab;
    });
  }, [funds, searchTerm, activeTab]);

  if (isLoading && !summary && funds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]"></div>
        <p className="text-ink-2 text-sm italic font-medium">
          Đang tải thông tin quỹ...
        </p>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="p-10 text-center max-w-md mx-auto animate-fade-in">
        <div className="bg-[var(--red-fill)] p-6 rounded-2xl border border-[var(--red-border)] shadow-sm">
          <p className="text-[var(--red-text)] font-bold">⚠️ {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 px-4 md:px-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[var(--rule)] pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-black text-ink-1 tracking-tight">
            Quỹ Lớp
          </h1>
          <p className="text-sm text-ink-2 mt-1">
            Quản lý thu chi và minh bạch tài chính trong lớp học
          </p>
        </div>

        <div className="bg-[var(--bg-surface-2)] p-1 rounded-xl flex w-full md:w-auto shadow-inner border border-[var(--rule)]">
          <button
            onClick={() => setActiveTab("INCOME")}
            className={`flex-1 md:flex-none px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all active:scale-95 ${
              activeTab === "INCOME"
                ? "bg-surface text-[var(--green-text)] shadow-sm font-black border border-[var(--rule)]"
                : "text-ink-2 hover:text-ink-1"
            }`}
          >
            Khoản Thu
          </button>
          <button
            onClick={() => setActiveTab("EXPENSE")}
            className={`flex-1 md:flex-none px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all active:scale-95 ${
              activeTab === "EXPENSE"
                ? "bg-surface text-[var(--warm-text)] shadow-sm font-black border border-[var(--rule)]"
                : "text-ink-2 hover:text-ink-1"
            }`}
          >
            Khoản Chi
          </button>
        </div>
      </div>

      <FundSummaryCards summary={summary} />

      {/* Danh sách giao dịch */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-[var(--bg-surface)] p-3 border border-[var(--rule)] rounded-2xl shadow-xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
            <input
              type="text"
              placeholder={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu..."
                  : "Tìm kiếm khoản chi..."
              }
              className="w-full bg-[var(--bg-surface-2)] border border-transparent focus:border-[var(--warm-400)] focus:bg-surface text-sm rounded-xl py-2 pl-10 pr-4 outline-none transition-all text-ink-1 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isAdminOrOwner && (
            <div className="flex gap-2 shrink-0">
              {activeTab === "INCOME" && (
                <button
                  onClick={() => setIsBankConfigOpen(true)}
                  className="flex items-center justify-center p-2.5 sm:px-4 sm:py-2 text-xs font-bold text-ink-2 bg-surface border border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] rounded-xl transition-all active:scale-95 shadow-2xs"
                  title="Cài đặt tài khoản ngân hàng"
                >
                  <Building2 className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Cài đặt Bank</span>
                </button>
              )}
              <button
                onClick={() => setIsFormOpen(true)}
                className={`flex items-center justify-center p-2.5 sm:px-5 sm:py-2 text-xs font-black text-white rounded-xl transition-all active:scale-95 shadow-sm ${
                  activeTab === "INCOME"
                    ? "bg-[var(--green-text)] hover:opacity-90 shadow-[var(--green-border)]"
                    : "bg-[var(--warm-600)] hover:opacity-90 shadow-[var(--warm-border)]"
                }`}
              >
                <Plus className="w-4 h-4 sm:mr-1.5" />
                <span>
                  {activeTab === "INCOME" ? "TẠO KHOẢN THU" : "TẠO KHOẢN CHI"}
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="bg-surface border border-[var(--rule)] rounded-2xl overflow-hidden shadow-xs">
          {filteredFunds.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-ink-3">
              <div className="w-12 h-12 bg-[var(--bg-surface-2)] rounded-full flex items-center justify-center mb-3 border border-[var(--rule)]">
                <Inbox className="w-5 h-5 opacity-40 text-ink-2" />
              </div>
              <p className="text-sm font-bold text-ink-2">
                Không tìm thấy giao dịch nào
              </p>
              <p className="text-xs opacity-60 mt-0.5">
                Hãy thử thay đổi từ khóa tìm kiếm
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-surface-2)]/60 text-ink-3 text-[10px] uppercase tracking-wider font-extrabold border-b border-[var(--rule)]">
                    <th className="px-6 py-3.5">Giao dịch / Nội dung</th>
                    <th className="px-6 py-3.5 text-right">Số tiền</th>
                    <th className="px-6 py-3.5 hidden md:table-cell">
                      Người tạo
                    </th>
                    <th className="px-6 py-3.5 text-right"></th>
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
                          setselectedFundDescription(f.description || "");
                        }}
                        onSubmitPayment={(f) => {
                          setSubmitPaymentFundId(f.id);
                          setSelectedFundTitle(f.title);
                          setselectedFundDescription(f.description || "");
                          setSelectedFundAmount(f.amount);
                          setSelectedFundQrUrl(f.qr_code_url);
                        }}
                        onDelete={handleDelete}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filteredFunds.length > 0 && (
          <div className="flex justify-between items-center px-4 py-2 bg-[var(--bg-surface-2)]/40 border border-[var(--rule)] rounded-xl">
            <div className="text-[11px] font-bold text-ink-3 uppercase tracking-wider">
              Hiển thị <strong>{filteredFunds.length}</strong> giao dịch
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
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

      {submitPaymentFundId && (
        <SubmitPaymentModal
          isOpen={true}
          onClose={() => setSubmitPaymentFundId(null)}
          fundId={submitPaymentFundId}
          classId={numericClassId}
          fundTitle={selectedFundTitle}
          fundDescription={selectedFundDescription}
          fundAmount={selectedFundAmount}
          qrCodeUrl={selectedFundQrUrl}
        />
      )}

      {viewPaymentsFundId && (
        <FundPaymentList
          isOpen={true}
          onClose={() => setViewPaymentsFundId(null)}
          fundId={viewPaymentsFundId}
          classId={numericClassId}
          fundTitle={selectedFundTitle}
          fundDescription={selectedFundDescription}
          isAdminOrOwner={isAdminOrOwner}
        />
      )}
    </div>
  );
};
