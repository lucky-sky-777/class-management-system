import React, { useState, useMemo, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Trash2,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  Inbox,
  Building2,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import { useFund, useFundPayment } from "../hooks/useFund";
import { FundFormModal } from "../components/FundFormModal";
import { BankConfigModal } from "../components/BankConfigModal";
import { BankQrModal } from "../components/BankQrModal";
import { SubmitPaymentModal } from "../components/SubmitPaymentModal";
import { FundPaymentList } from "../components/FundPaymentList";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import type { ID } from "@shared/utils/common";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/Button";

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
  const [confirmDeleteId, setConfirmDeleteId] = useState<ID | null>(null);

  const getUserName = (userId: ID) => {
    const member = members.find((m) => String(m.userId) === String(userId));
    return member?.displayName || member?.username || `Thành viên #${userId}`;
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
    return <PageLoader label="Đang tải thông tin quỹ lớp…" />;
  }

  if (error && !summary) {
    return (
      <div className="p-6 max-w-md mx-auto animate-fade-in">
        <div role="alert" className="alert alert-danger justify-center">
          <span className="font-semibold">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--rule)] pb-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
            Quỹ lớp
          </h1>
          <p className="text-sm text-[var(--ink-2)] mt-1">
            Quản lý thu chi và minh bạch tài chính trong lớp học
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Loại giao dịch"
          className="bg-[var(--bg-surface-2)] p-1 rounded-[var(--r-lg)] flex w-full sm:w-auto border border-[var(--rule)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "INCOME"}
            onClick={() => setActiveTab("INCOME")}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold rounded-[var(--r-md)] transition-colors ${
              activeTab === "INCOME"
                ? "bg-[var(--bg-surface)] text-[var(--green-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            Khoản thu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "EXPENSE"}
            onClick={() => setActiveTab("EXPENSE")}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold rounded-[var(--r-md)] transition-colors ${
              activeTab === "EXPENSE"
                ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            Khoản chi
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="sm:col-span-2 stat-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="stat-label mb-0">Số dư hiện tại</span>
            <div className="p-2 bg-[var(--primary-fill)] text-[var(--primary-text)] rounded-[var(--r-md)] border border-[var(--primary-border)]">
              <Wallet className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="stat-value text-[var(--primary-text)] flex items-baseline gap-1">
            <span>
              {summary?.balance ? summary.balance.toLocaleString("vi-VN") : "0"}
            </span>
            <span className="text-base font-sans font-medium">đ</span>
          </div>
        </div>

        <div className="stat-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="stat-label mb-0">Tổng thu</span>
            <div className="p-2 bg-[var(--green-fill)] text-[var(--green-text)] rounded-[var(--r-md)] border border-[var(--green-border)]">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="stat-value text-2xl text-[var(--green-text)] flex items-baseline gap-1">
            <span>
              {summary?.total_income
                ? summary.total_income.toLocaleString("vi-VN")
                : "0"}
            </span>
            <span className="text-sm font-sans font-medium">đ</span>
          </div>
        </div>

        <div className="stat-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="stat-label mb-0">Tổng chi</span>
            <div className="p-2 bg-[var(--bg-surface-2)] text-[var(--ink-2)] rounded-[var(--r-md)] border border-[var(--rule)]">
              <TrendingDown className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="stat-value text-2xl text-[var(--ink-1)] flex items-baseline gap-1">
            <span>
              {summary?.total_expense
                ? summary.total_expense.toLocaleString("vi-VN")
                : "0"}
            </span>
            <span className="text-sm font-sans font-medium">đ</span>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="space-y-4">
        <div className="card p-3 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <label htmlFor="fund-search" className="sr-only">
              Tìm kiếm giao dịch
            </label>
            <div className="input-field h-9">
              <Search
                className="w-4 h-4 text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <input
                id="fund-search"
                type="text"
                placeholder={
                  activeTab === "INCOME"
                    ? "Tìm kiếm khoản thu…"
                    : "Tìm kiếm khoản chi…"
                }
                className="text-xs py-1.5"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {isAdminOrOwner && (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {activeTab === "INCOME" && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsBankConfigOpen(true)}
                  leftIcon={<Building2 className="w-4 h-4" />}
                >
                  Cài đặt ngân hàng
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsFormOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                {activeTab === "INCOME" ? "Tạo khoản thu" : "Tạo khoản chi"}
              </Button>
            </div>
          )}
        </div>

        <div className="card">
          {filteredFunds.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Inbox className="w-5 h-5" />}
                title="Không tìm thấy giao dịch nào"
                description="Hãy thử thay đổi từ khóa tìm kiếm hoặc tạo giao dịch mới."
                className="border-none"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Giao dịch / Nội dung</th>
                    <th className="text-right">Số tiền</th>
                    <th className="hidden md:table-cell">Người tạo</th>
                    <th className="text-right w-28">Thao tác</th>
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
                      <tr key={fund.id} className="group">
                        <td>
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`hidden sm:flex w-9 h-9 rounded-[var(--r-md)] items-center justify-center shrink-0 border ${
                                fund.type === "INCOME"
                                  ? "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]"
                                  : "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                              }`}
                              aria-hidden="true"
                            >
                              {fund.type === "INCOME" ? (
                                <ArrowDownLeft className="w-4 h-4" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-[var(--ink-1)] text-sm flex items-center gap-2 flex-wrap">
                                <span className="truncate">{fund.title}</span>
                                {latestPayment && (
                                  <span
                                    className={`pill text-[11px] py-0 px-2 ${
                                      latestPayment.status === "APPROVED"
                                        ? "pill-green"
                                        : latestPayment.status === "PENDING"
                                          ? "pill-amber"
                                          : latestPayment.status === "REJECTED"
                                            ? "pill-red"
                                            : "bg-[var(--bg-surface-2)] text-[var(--ink-3)] border-[var(--rule)]"
                                    }`}
                                  >
                                    {latestPayment.status === "APPROVED"
                                      ? "Đã đóng"
                                      : latestPayment.status === "PENDING"
                                        ? "Chờ duyệt"
                                        : latestPayment.status === "REJECTED"
                                          ? "Bị từ chối"
                                          : "Đã hủy"}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-xs text-[var(--ink-3)] tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3" aria-hidden="true" />
                                  {new Date(fund.created_at).toLocaleDateString(
                                    "vi-VN",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )}
                                </span>
                                {fund.description && (
                                  <span
                                    className="truncate max-w-[200px] sm:max-w-[260px]"
                                    title={fund.description}
                                  >
                                    · {fund.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="text-right">
                          <span
                            className={`text-sm sm:text-base font-mono font-bold tabular-nums whitespace-nowrap ${
                              fund.type === "INCOME"
                                ? "text-[var(--green-text)]"
                                : "text-[var(--ink-1)]"
                            }`}
                          >
                            {fund.type === "INCOME" ? "+" : "-"}
                            {fund.amount.toLocaleString("vi-VN")} đ
                          </span>
                        </td>

                        <td className="hidden md:table-cell">
                          <div className="flex items-center gap-2 text-xs text-[var(--ink-2)] font-medium min-w-0">
                            <Avatar
                              name={getUserName(fund.creator_user_id)}
                              size="xs"
                            />
                            <span className="truncate max-w-[130px]">
                              {getUserName(fund.creator_user_id)}
                            </span>
                          </div>
                        </td>

                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
                            {fund.type === "INCOME" &&
                              (isAdminOrOwner ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setViewPaymentsFundId(fund.id);
                                    setSelectedFundTitle(fund.title);
                                    setselectedFundDescription(
                                      fund.description || "",
                                    );
                                  }}
                                  aria-label={`Xem và duyệt minh chứng cho ${fund.title}`}
                                  className="p-2 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] rounded-[var(--r-md)] transition-colors"
                                  title="Xem và duyệt minh chứng"
                                >
                                  <ShieldCheck className="w-4 h-4" />
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        latestPayment?.status === "PENDING" ||
                                        latestPayment?.status === "APPROVED"
                                      )
                                        return;
                                      setSubmitPaymentFundId(fund.id);
                                      setSelectedFundTitle(fund.title);
                                      setselectedFundDescription(
                                        fund.description || "",
                                      );
                                      setSelectedFundAmount(fund.amount);
                                      setSelectedFundQrUrl(fund.qr_code_url);
                                    }}
                                    disabled={
                                      latestPayment?.status === "PENDING" ||
                                      latestPayment?.status === "APPROVED"
                                    }
                                    aria-label={`Nộp minh chứng cho ${fund.title}`}
                                    className={`p-2 rounded-[var(--r-md)] transition-colors ${
                                      latestPayment?.status === "PENDING" ||
                                      latestPayment?.status === "APPROVED"
                                        ? "text-[var(--ink-4)] cursor-not-allowed opacity-50"
                                        : "text-[var(--ink-3)] hover:text-[var(--green-text)] hover:bg-[var(--green-fill)]"
                                    }`}
                                    title={
                                      latestPayment?.status === "PENDING"
                                        ? "Đang chờ duyệt minh chứng"
                                        : latestPayment?.status === "APPROVED"
                                          ? "Đã nộp và phê duyệt thành công"
                                          : "Nộp minh chứng thanh toán"
                                    }
                                  >
                                    <QrCode className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setViewPaymentsFundId(fund.id);
                                      setSelectedFundTitle(fund.title);
                                      setselectedFundDescription(
                                        fund.description || "",
                                      );
                                    }}
                                    aria-label={`Xem minh chứng đã nộp cho ${fund.title}`}
                                    className="p-2 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] rounded-[var(--r-md)] transition-colors"
                                    title="Xem minh chứng đã nộp"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                  </button>
                                </>
                              ))}

                            {isAdminOrOwner && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(fund.id)}
                                aria-label={`Xóa giao dịch ${fund.title}`}
                                className="p-2 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-colors"
                                title="Xóa giao dịch"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filteredFunds.length > 0 && (
          <div className="px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-lg)] text-xs font-medium text-[var(--ink-3)] tabular-nums">
            Hiển thị <strong className="text-[var(--ink-1)]">{filteredFunds.length}</strong> giao dịch
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId !== null) {
            await deleteFund(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
        title="Xóa giao dịch"
        description="Bạn có chắc chắn muốn xóa giao dịch này khỏi sổ quỹ lớp không?"
        confirmText="Xóa giao dịch"
        variant="danger"
      />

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
