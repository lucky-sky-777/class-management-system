import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, XCircle } from "lucide-react";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Button } from "@shared/components/Button";

export const OAuth2RedirectHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refetch } = useFetchCurrentUser();
  const { fetchTokenWithAuthCode } = useAuthInternal();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const auth_code = searchParams.get("authorization-code");
  const provider = searchParams.get("provider");
  const backendError = searchParams.get("error-message");

  useEffect(() => {
    const processAuthentication = async () => {
      if (backendError) {
        setErrorMsg(decodeURIComponent(backendError));
        return;
      }

      if (auth_code && provider) {
        try {
          await fetchTokenWithAuthCode(auth_code, provider);
          await refetch();
          navigate("/", { replace: true });
        } catch (err) {
          console.error(
            "Lỗi khi tải thông tin người dùng đăng nhập qua OAuth2:",
            err,
          );
          setErrorMsg(
            "Không thể xác thực thông tin tài khoản sau khi đăng nhập.",
          );
        }
      } else {
        setErrorMsg(
          "Thông tin xác thực từ máy chủ không hợp lệ hoặc bị thiếu.",
        );
      }
    };

    processAuthentication();
  }, [auth_code, provider, backendError]);

  return (
    <div className="min-h-dvh bg-[var(--bg-paper)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="card w-full max-w-[420px] shadow-[var(--shadow-sm)] animate-fade-up p-8 text-center flex flex-col items-center">
        <div className="w-11 h-11 rounded-[var(--r-lg)] bg-[var(--primary)] flex items-center justify-center font-serif font-semibold text-white text-lg mb-6 shadow-[var(--shadow-xs)]">
          E
        </div>

        {!errorMsg ? (
          <div className="space-y-3 flex flex-col items-center">
            <Loader2
              className="w-8 h-8 text-[var(--primary)] animate-spin mb-1"
              aria-hidden="true"
            />
            <h1 className="text-xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
              Đang kết nối tài khoản…
            </h1>
            <p className="text-sm text-[var(--ink-2)]">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn. Vui lòng
              đợi trong giây lát.
            </p>
          </div>
        ) : (
          <div className="space-y-4 w-full">
            <div className="w-11 h-11 rounded-full bg-[var(--red-fill)] border border-[var(--red-border)] flex items-center justify-center text-[var(--red-text)] mx-auto">
              <XCircle size={22} aria-hidden="true" />
            </div>
            <h1 className="text-xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
              Đăng nhập không thành công
            </h1>
            <p className="text-sm text-[var(--ink-2)] bg-[var(--bg-surface-2)] p-3.5 rounded-[var(--r-md)] border border-[var(--rule)]">
              {errorMsg}
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate("/login", { replace: true })}
              className="w-full"
            >
              Quay lại trang đăng nhập
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
