import React, { useState, useMemo, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Badge,
  Button,
  EmptyState,
  Icons,
  Metric,
  SearchField,
  SegmentedControl,
  UICard,
  UISectionHeader,
} from "@/components/lg";
import { useFund, useFundPayment } from "../hooks/useFund";
import { FundFormModal } from "../components/FundFormModal";
import { BankConfigModal } from "../components/BankConfigModal";
import { BankQrModal } from "../components/BankQrModal";
import { SubmitPaymentModal } from "../components/SubmitPaymentModal";
import { FundPaymentList } from "../components/FundPaymentList";
import { useAuth } from "@features/auth";
import { useMembers } from "@features/member/hooks/useMembers";
import { Avatar } from "@shared/components/ui/Avatar";
import type { ID } from "@shared/utils/common";
import { cn } from "@/lib/cn";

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
  const [submitPaymentFundId, setSubmitPaymentFundId] = useState<ID | null>(null);
  const [viewPaymentsFundId, setViewPaymentsFundId] = useState<ID | null>(null);
  const [selectedFundTitle, setSelectedFundTitle] = useState("");
  const [selectedFundDescription, setselectedFundDescription] = useState("");
  const [selectedFundAmount, setSelectedFundAmount] = useState(0);
  const [selectedFundQrUrl, setSelectedFundQrUrl] = useState<string | undefined>(
    undefined,
  );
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
      <div className="flex min-h-[20rem] flex-col items-center justify-center gap-2 text-ink-2">
        <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
        <p className="text-ui-callout">Đang tải thông tin quỹ...</p>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <UICard className="mx-auto max-w-md">
        <EmptyState
          icon={<Icons.Warning size={22} />}
          title="Không thể tải quỹ lớp"
          body={error}
        />
      </UICard>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[64rem] flex-col gap-6">
      <UISectionHeader
        title="Quỹ lớp"
        description="Quản lý thu chi và minh bạch tài chính trong lớp học."
        action={
          <SegmentedControl
            aria-label="Loại giao dịch"
            size="sm"
            options={[
              { value: "INCOME", label: "Khoản thu" },
              { value: "EXPENSE", label: "Khoản chi" },
            ]}
            value={activeTab}
            onChange={(val) => setActiveTab(val as "INCOME" | "EXPENSE")}
          />
        }
      />

      <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-3">
        <Metric
          label="Số dư hiện tại"
          value={`${summary?.balance ? summary.balance.toLocaleString("vi-VN") : "0"} đ`}
        />
        <Metric
          label="Tổng thu"
          value={`${summary?.total_income ? summary.total_income.toLocaleString("vi-VN") : "0"} đ`}
        />
        <Metric
          label="Tổng chi"
          value={`${summary?.total_expense ? summary.total_expense.toLocaleString("vi-VN") : "0"} đ`}
        />
      </div>

      <UICard padded={false} className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-hairline p-card-ui sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 sm:max-w-sm">
            <SearchField
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder={
                activeTab === "INCOME"
                  ? "Tìm kiếm khoản thu..."
                  : "Tìm kiếm khoản chi..."
              }
            />
          </div>

          {isAdminOrOwner && (
            <div className="flex shrink-0 items-center gap-2">
              {activeTab === "INCOME" && (
                <Button
                  type="button"
                  variant="secondary"
                  size="ui"
                  onClick={() => setIsBankConfigOpen(true)}
                >
                  <Icons.Bank size={16} />
                  <span>Cài đặt ngân hàng</span>
                </Button>
              )}
              <Button
                type="button"
                variant="accent"
                size="ui"
                onClick={() => setIsFormOpen(true)}
              >
                <Icons.Plus size={16} />
                <span>{activeTab === "INCOME" ? "Tạo khoản thu" : "Tạo khoản chi"}</span>
              </Button>
            </div>
          )}
        </div>

        {filteredFunds.length === 0 ? (
          <EmptyState
            icon={<Icons.Banknotes size={22} />}
            title="Không tìm thấy giao dịch nào"
            body="Hãy thử thay đổi từ khóa tìm kiếm hoặc tạo giao dịch mới."
          />
        ) : (
          <div className="lg-table__scroll">
            <table className="lg-table">
              <caption className="sr-only">Danh sách giao dịch quỹ lớp</caption>
              <thead>
                <tr>
                  <th scope="col">Giao dịch</th>
                  <th scope="col" data-align="end">Số tiền</th>
                  <th scope="col" className="hidden md:table-cell">Người tạo</th>
                  <th scope="col" data-align="end">Thao tác</th>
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
                            Number(current.id) > Number(latest.id) ? current : latest,
                          myPayments[0],
                        )
                      : undefined;

                  return (
                    <tr key={fund.id} className="group">
                      <td>
                        <div className="flex flex-col gap-0.5 py-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-ui-headline text-ink">{fund.title}</span>
                            {latestPayment && (
                              <Badge
                                tone={
                                  latestPayment.status === "APPROVED"
                                    ? "success"
                                    : latestPayment.status === "PENDING"
                                      ? "warning"
                                      : latestPayment.status === "REJECTED"
                                        ? "danger"
                                        : "neutral"
                                }
                              >
                                {latestPayment.status === "APPROVED"
                                  ? "Đã đóng"
                                  : latestPayment.status === "PENDING"
                                    ? "Chờ duyệt"
                                    : latestPayment.status === "REJECTED"
                                      ? "Bị từ chối"
                                      : "Đã hủy"}
                              </Badge>
                            )}
                          </div>
                          <p className="text-ui-caption tabular-nums text-ink-2">
                            {new Date(fund.created_at).toLocaleDateString("vi-VN", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {fund.description ? ` · ${fund.description}` : ""}
                          </p>
                        </div>
                      </td>

                      <td
                        data-align="end"
                        className={cn(
                          "font-medium tabular-nums",
                          fund.type === "INCOME" ? "text-success-text" : "text-ink",
                        )}
                      >
                        {fund.type === "INCOME" ? "+" : "-"}
                        {fund.amount.toLocaleString("vi-VN")} đ
                      </td>

                      <td className="hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <Avatar name={getUserName(fund.creator_user_id)} size="xs" />
                          <span className="text-ui-callout text-ink-2">
                            {getUserName(fund.creator_user_id)}
                          </span>
                        </div>
                      </td>

                      <td data-align="end">
                        <div className="inline-flex items-center gap-1">
                          {fund.type === "INCOME" &&
                            (isAdminOrOwner ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-ui"
                                onClick={() => {
                                  setViewPaymentsFundId(fund.id);
                                  setSelectedFundTitle(fund.title);
                                  setselectedFundDescription(fund.description || "");
                                }}
                                aria-label="Xem và duyệt minh chứng"
                              >
                                <Icons.ShieldCheck size={16} />
                              </Button>
                            ) : (
                              <>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-ui"
                                  disabled={
                                    latestPayment?.status === "PENDING" ||
                                    latestPayment?.status === "APPROVED"
                                  }
                                  onClick={() => {
                                    if (
                                      latestPayment?.status === "PENDING" ||
                                      latestPayment?.status === "APPROVED"
                                    )
                                      return;
                                    setSubmitPaymentFundId(fund.id);
                                    setSelectedFundTitle(fund.title);
                                    setselectedFundDescription(fund.description || "");
                                    setSelectedFundAmount(fund.amount);
                                    setSelectedFundQrUrl(fund.qr_code_url);
                                  }}
                                  aria-label="Nộp minh chứng thanh toán"
                                >
                                  <Icons.QrCode size={16} />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-ui"
                                  onClick={() => {
                                    setViewPaymentsFundId(fund.id);
                                    setSelectedFundTitle(fund.title);
                                    setselectedFundDescription(fund.description || "");
                                  }}
                                  aria-label="Xem minh chứng đã nộp"
                                >
                                  <Icons.ShieldCheck size={16} />
                                </Button>
                              </>
                            ))}

                          {isAdminOrOwner && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-ui"
                              onClick={() => handleDelete(fund.id)}
                              aria-label="Xóa giao dịch"
                              className="text-ink-2 hover:text-danger-text"
                            >
                              <Icons.Trash size={16} />
                            </Button>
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

        {filteredFunds.length > 0 && (
          <div className="border-t border-hairline px-card-ui py-2.5 text-ui-subhead tabular-nums text-ink-2">
            Hiển thị {filteredFunds.length} giao dịch
          </div>
        )}
      </UICard>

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
