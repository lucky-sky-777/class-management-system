import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Icons } from "@/components/lg";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Button } from "@shared/components/ui";
import { AuthShell } from "../components/AuthShell";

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
    <AuthShell>
      <div className="rounded-ui-card border border-hairline bg-surface p-8 text-center">
        <div
          role={!errorMsg ? "status" : "alert"}
          aria-live={!errorMsg ? "polite" : undefined}
          className={!errorMsg ? "flex flex-col items-center gap-3" : "space-y-4"}
        >
          {errorMsg && (
            <div className="mx-auto grid size-11 place-items-center rounded-pill bg-danger/10 text-danger-text">
              <Icons.Error size={22} />
            </div>
          )}
          {!errorMsg && (
            <Icons.Refresh size={24} className="animate-spin text-accent-strong" />
          )}
          <h1 className="text-ui-title-2 text-ink">
            {!errorMsg ? "Đang kết nối tài khoản…" : "Đăng nhập không thành công"}
          </h1>
          {!errorMsg ? (
            <p className="max-w-xs text-ui-callout text-ink-2">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn. Vui lòng đợi trong giây lát.
            </p>
          ) : (
            <>
              <p className="break-words rounded-ui-control border border-hairline bg-canvas-subtle px-3.5 py-3 text-ui-callout text-ink-2">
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
            </>
          )}
        </div>
      </div>
    </AuthShell>
  );
};
