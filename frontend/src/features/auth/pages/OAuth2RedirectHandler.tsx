import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";
import { Button, Card } from "@shared/components/ui";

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
          navigate(paths.home, { replace: true });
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
    <div
      data-density="product"
      className="lg-root flex min-h-dvh flex-col items-center justify-center bg-canvas-subtle p-4 sm:p-6"
    >
      <Card
        as="div"
        className="flex w-full max-w-[400px] flex-col items-center rounded-ui-window p-8 text-center"
      >
        <div className="mb-6 grid size-11 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
          <Icons.AcademicCap size={24} />
        </div>

        {!errorMsg ? (
          <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
            <Icons.Refresh size={22} className="animate-spin text-accent-strong" />
            <h1 className="text-ui-title-2 text-ink">Đang kết nối tài khoản…</h1>
            <p className="max-w-xs text-ui-callout text-ink-2">
              Hệ thống đang thiết lập phiên đăng nhập an toàn của bạn. Vui lòng đợi trong giây lát.
            </p>
          </div>
        ) : (
          <div role="alert" className="w-full space-y-4">
            <div className="mx-auto grid size-11 place-items-center rounded-pill bg-danger/[0.12] text-danger-text">
              <Icons.Error size={22} />
            </div>
            <h2 className="text-ui-title-2 text-ink">Đăng nhập không thành công</h2>
            <p className="break-words rounded-ui-control bg-canvas-subtle px-3.5 py-3 text-ui-callout text-ink-2">
              {errorMsg}
            </p>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate(paths.login, { replace: true })}
            >
              Quay lại trang đăng nhập
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
