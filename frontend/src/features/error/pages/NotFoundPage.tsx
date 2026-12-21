import React from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
import { Button } from "@shared/components/ui";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas-subtle p-6">
      <div className="w-full max-w-md space-y-5 rounded-ui-card border border-hairline bg-surface p-8 text-center">
        <p
          aria-hidden="true"
          className="select-none font-mono text-ui-metric-lg tabular-nums text-ink-3"
        >
          404
        </p>

        <div className="space-y-1.5">
          <h1 className="text-ui-title-1 text-ink">Không tìm thấy trang</h1>
          <p className="text-ui-callout text-ink-2">
            Đường dẫn bạn đang truy cập có thể đã thay đổi hoặc không còn tồn tại trong Class Management.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2 pt-2 sm:flex-row">
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(-1)}
            leftIcon={<Icons.ArrowLeft size={16} />}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate("/")}
            leftIcon={<Icons.Home size={16} />}
          >
            Về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
};
