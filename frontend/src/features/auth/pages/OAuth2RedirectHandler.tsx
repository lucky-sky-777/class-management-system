import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Button } from "@shared/components/ui/Button";

export const OAuth2RedirectHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refetch } = useFetchCurrentUser();
  const { fetchTokenWithAuthCode } = useAuthInternal();
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    const backendError = searchParams.get("error-message");
    if (backendError) return decodeURIComponent(backendError);
    if (!searchParams.get("authorization-code") || !searchParams.get("provider")) {
      return "Thông tin xác thực từ máy chủ không hợp lệ hoặc bị thiếu.";
    }
    return null;
  });

  const authCode = searchParams.get("authorization-code");
  const provider = searchParams.get("provider");
  const backendError = searchParams.get("error-message");

  useEffect(() => {
    if (backendError || !authCode || !provider) return;

    let cancelled = false;
    const processAuth = async () => {
      try {
        const ok = await fetchTokenWithAuthCode(authCode, provider);
        if (cancelled) return;
        if (!ok) {
          setErrorMsg("Không thể trao đổi mã xác thực OAuth2.");
          return;
        }
        await refetch();
        if (!cancelled) {
          navigate("/", { replace: true });
        }
      } catch {
        if (!cancelled) {
          setErrorMsg("Không thể xác thực thông tin tài khoản sau khi đăng nhập.");
        }
      }
    };
    void processAuth();
    return () => {
      cancelled = true;
    };
  }, [authCode, provider, backendError, fetchTokenWithAuthCode, refetch, navigate]);

  return (
    <div className="min-h-[100svh] bg-[var(--bg-paper)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px] bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[20px] shadow-[var(--shadow-sm)] p-8 text-center flex flex-col items-center gap-4">
        <div
          className="w-10 h-10 rounded-[12px] bg-[var(--ink-1)] text-[var(--canvas)] flex items-center justify-center text-sm font-semibold tracking-tight"
          aria-hidden="true"
        >
          CM
        </div>

        {!errorMsg ? (
          <>
            <span
              className="w-7 h-7 border-2 border-[var(--rule-md)] border-t-[var(--ink-1)] rounded-full animate-spin mt-2"
              aria-hidden="true"
            />
            <h1 className="text-[18px] font-semibold text-[var(--ink-1)]">
              Đang kết nối tài khoản…
            </h1>
            <p className="text-[13px] text-[var(--ink-3)] leading-5">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-[18px] font-semibold text-[var(--red-text)]">
              Đăng nhập không thành công
            </h1>
            <p className="text-[13px] text-[var(--ink-2)] bg-[var(--bg-surface-2)] p-3 rounded-[10px] border border-[var(--rule)] w-full">
              {errorMsg}
            </p>
            <Button
              variant="accent"
              className="w-full mt-2 rounded-[10px]"
              onClick={() => navigate("/login", { replace: true })}
            >
              Quay lại đăng nhập
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
