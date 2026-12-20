import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap, Loader2, XCircle } from "lucide-react";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Button } from "@shared/components/ui";

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export const OAuth2RedirectHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refetch } = useFetchCurrentUser();
  const { fetchTokenWithAuthCode } = useAuthInternal();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const processedCodeRef = useRef<string | null>(null);

  const authCode = searchParams.get("authorization-code");
  const provider = searchParams.get("provider");
  const backendError = searchParams.get("error-message");

  useEffect(() => {
    const processKey = `${provider ?? ""}:${authCode ?? ""}:${backendError ?? ""}`;
    if (processedCodeRef.current === processKey) return;
    processedCodeRef.current = processKey;

    const processAuthentication = async () => {
      if (backendError) {
        setErrorMsg(safeDecode(backendError));
        return;
      }

      if (authCode && provider) {
        try {
          await fetchTokenWithAuthCode(authCode, provider);
          await refetch();
          navigate("/", { replace: true });
        } catch (err: unknown) {
          console.error(
            "Lỗi khi tải thông tin người dùng đăng nhập qua OAuth2:",
            err,
          );
          setErrorMsg(
            "Không thể xác thực thông tin tài khoản sau khi đăng nhập. Vui lòng thử lại.",
          );
        }
      } else {
        setErrorMsg("Thông tin xác thực từ máy chủ không hợp lệ hoặc bị thiếu.");
      }
    };

    processAuthentication();
  }, [authCode, provider, backendError, fetchTokenWithAuthCode, refetch, navigate]);

  return (
    <div className="min-h-screen min-h-dvh bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[440px] rounded-2xl border border-[var(--rule)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-8 text-center flex flex-col items-center animate-fade-up">
        <div
          className="w-11 h-11 rounded-xl bg-[var(--primary-solid)] flex items-center justify-center text-white mb-6 shadow-[var(--shadow-sm)]"
          aria-hidden="true"
        >
          <GraduationCap size={24} strokeWidth={2.2} />
        </div>

        {!errorMsg ? (
          <div role="status" aria-live="polite" className="space-y-3 flex flex-col items-center">
            <Loader2
              size={30}
              className="animate-spin text-[var(--primary)]"
              aria-hidden="true"
            />
            <h1 className="text-xl font-bold text-[var(--ink-1)] tracking-tight">
              Đang kết nối tài khoản…
            </h1>
            <p className="text-sm text-[var(--ink-3)] max-w-xs">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn. Vui lòng đợi trong giây lát.
            </p>
          </div>
        ) : (
          <div role="alert" className="space-y-4 w-full">
            <div
              className="w-12 h-12 rounded-full bg-[var(--red-fill)] border border-[var(--red-border)] flex items-center justify-center text-[var(--red-text)] mx-auto"
              aria-hidden="true"
            >
              <XCircle size={24} />
            </div>
            <h1 className="text-xl font-bold text-[var(--red-text)] tracking-tight">
              Đăng nhập không thành công
            </h1>
            <p className="text-sm text-[var(--ink-2)] bg-[var(--bg-surface-2)] p-3.5 rounded-[var(--r-md)] border border-[var(--rule)] break-words">
              {errorMsg}
            </p>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate("/login", { replace: true })}
            >
              Quay lại trang đăng nhập
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
