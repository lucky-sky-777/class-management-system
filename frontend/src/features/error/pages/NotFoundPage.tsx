import React from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { Badge, Button } from "@shared/components/ui";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      data-density="product"
      className="lg-root flex min-h-dvh items-center justify-center bg-canvas p-6 text-center"
    >
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center gap-3">
          <span
            aria-hidden="true"
            className="select-none text-ui-metric-lg font-semibold tracking-tight tabular-nums text-ink-3"
          >
            404
          </span>
          <Badge variant="neutral">Không tìm thấy trang</Badge>
        </div>

        <div className="space-y-2">
          <h1 className="text-ui-title-1 text-ink">
            Trang này không tồn tại
          </h1>
          <p className="text-ui-callout text-ink-2">
            Đường dẫn bạn đang truy cập có thể đã thay đổi hoặc không còn tồn tại trong hệ thống iClass.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2.5 pt-2 sm:flex-row">
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate(-1)}
            leftIcon={<Icons.ArrowLeft size={16} />}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate(paths.home)}
            leftIcon={<Icons.Home size={16} />}
          >
            Về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
};
