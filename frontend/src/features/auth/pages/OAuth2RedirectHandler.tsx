import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle } from "lucide-react";
import { fetchAndStoreCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { BrandMark } from "@shared/components/ui/BrandMark";

export const OAuth2RedirectHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchTokenWithAuthCode } = useAuthInternal();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const auth_code = searchParams.get("authorization-code");
  const provider = searchParams.get("provider");
  const backendError = searchParams.get("error-message");

  useEffect(() => {
    let active = true;
    const processAuthentication = async () => {
      if (backendError) {
        if (active) setErrorMsg(decodeURIComponent(backendError));
        return;
      }

      if (auth_code && provider) {
        try {
          const ok = await fetchTokenWithAuthCode(auth_code, provider);
          if (!ok) {
            if (active)
              setErrorMsg(
                "Không thể xác thực thông tin tài khoản sau khi đăng nhập.",
              );
            return;
          }
          await fetchAndStoreCurrentUser(true);
          if (active) navigate("/", { replace: true });
        } catch {
          if (active)
            setErrorMsg(
              "Không thể xác thực thông tin tài khoản sau khi đăng nhập.",
            );
        }
      } else {
        if (active)
          setErrorMsg(
            "Thông tin xác thực từ máy chủ không hợp lệ hoặc bị thiếu.",
          );
      }
    };

    processAuthentication();
    return () => {
      active = false;
    };
  }, [auth_code, provider, backendError, fetchTokenWithAuthCode, navigate]);

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-paper)] flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] surface-card p-8 text-center shadow-[var(--shadow-sm)] animate-fade-up flex flex-col items-center">
        <BrandMark size={40} className="mb-5" />

        {!errorMsg ? (
          <div className="space-y-3 flex flex-col items-center" role="status" aria-live="polite">
            <div className="w-6 h-6 rounded-full border-2 border-[var(--rule-md)] border-t-[var(--accent)] animate-spin" />
            <h1 className="text-[18px] font-semibold text-[var(--ink-1)] tracking-[-0.015em]">
              Đang kết nối tài khoản…
            </h1>
            <p className="text-[13px] text-[var(--ink-2)]">
              Vui lòng đợi trong khi thiết lập phiên đăng nhập.
            </p>
          </div>
        ) : (
          <div className="space-y-4 w-full">
            <div className="w-10 h-10 rounded-full bg-[var(--red-fill)] text-[var(--red-text)] flex items-center justify-center mx-auto">
              <XCircle size={20} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h1 className="text-[18px] font-semibold text-[var(--ink-1)] tracking-[-0.015em]">
              Đăng nhập không thành công
            </h1>
            <p className="text-[13px] text-[var(--ink-2)] bg-[var(--bg-surface-2)] px-3.5 py-2.5 rounded-[var(--r-control)] border border-[var(--rule)]">
              {errorMsg}
            </p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="btn-ui btn-ui-primary w-full h-10"
            >
              Quay lại đăng nhập
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
