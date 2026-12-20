import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Icons, UICard } from "@/components/lg";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthInternal } from "@features/auth/hooks/useAuthInternal";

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
          console.error("Lỗi khi tải thông tin người dùng đăng nhập qua OAuth2:", err);
          setErrorMsg("Không thể xác thực thông tin tài khoản sau khi đăng nhập.");
        }
      } else {
        setErrorMsg("Thông tin xác thực từ máy chủ không hợp lệ hoặc bị thiếu.");
      }
    };

    processAuthentication();
  }, [auth_code, provider, backendError]);

  return (
    <div className="flex min-h-dvh items-center justify-center px-app py-8">
      <UICard className="flex w-full max-w-[26rem] flex-col items-center p-8 text-center" padded={false}>
        <div className="mb-5 grid size-10 place-items-center rounded-ui-control bg-ink text-ui-title-3 text-canvas">
          C
        </div>

        {!errorMsg ? (
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            <h1 className="text-ui-title-2 text-ink">Đang kết nối tài khoản...</h1>
            <p className="text-ui-callout text-ink-2">
              Hệ thống đang thiết lập phiên đăng nhập của bạn. Vui lòng đợi trong giây lát.
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3">
            <div className="grid size-11 place-items-center rounded-pill bg-danger/10 text-danger-text">
              <Icons.Error size={22} />
            </div>
            <p className="text-ui-title-2 text-ink">Đăng nhập không thành công</p>
            <p className="w-full rounded-ui-control bg-surface-2 px-3 py-2.5 text-ui-callout text-ink-2">
              {errorMsg}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="ui"
              className="mt-2 w-full"
              onClick={() => navigate("/login", { replace: true })}
            >
              Quay lại trang đăng nhập
            </Button>
          </div>
        )}
      </UICard>
    </div>
  );
};
