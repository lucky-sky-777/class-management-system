import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas p-4 sm:p-6">
      <div className="flex w-full max-w-md flex-col items-center rounded-xl border border-hairline bg-surface p-8 text-center shadow-elev-1">
        <span className="mb-6 grid size-10 place-items-center rounded-lg bg-accent-fill text-accent-ink">
          <Icons.AcademicCap size={20} />
        </span>

        {!errorMsg ? (
          <div role="status" aria-live="polite" className="flex flex-col items-center gap-2.5">
            <Icons.Refresh size={22} className="animate-spin text-ink-3" />
            <h1 className="text-base font-semibold text-ink">
              Đang kết nối tài khoản…
            </h1>
            <p className="max-w-xs text-sm text-ink-2">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn. Vui lòng
              đợi trong giây lát.
            </p>
          </div>
        ) : (
          <div role="alert" className="w-full space-y-4">
            <div className="mx-auto grid size-11 place-items-center rounded-lg bg-danger/10 text-danger-text">
              <Icons.Error size={22} />
            </div>
            <h2 className="text-base font-semibold text-ink">
              Đăng nhập không thành công
            </h2>
            <p className="break-words rounded-lg border border-hairline bg-surface-2 px-3.5 py-3 text-xs text-ink-2">
              {errorMsg}
            </p>
            <Button
              variant="primary"
              size="md"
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
