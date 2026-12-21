import React from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { Badge, Button } from "@shared/components/ui";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas p-6 text-center">
      <div className="w-full max-w-md rounded-xl border border-hairline bg-surface p-8 shadow-elev-1">
        <div className="flex flex-col items-center gap-3">
          <span
            aria-hidden="true"
            className="select-none text-5xl font-semibold tracking-tight tabular-nums text-ink-3"
          >
            404
          </span>
          <Badge variant="neutral">Không tìm thấy trang</Badge>
        </div>

        <div className="mt-4 space-y-1.5">
          <h1 className="text-lg font-semibold text-ink">
            Trang này không tồn tại
          </h1>
          <p className="text-sm text-ink-2">
            Đường dẫn bạn đang truy cập có thể đã thay đổi hoặc không còn tồn
            tại trong hệ thống Class Management.
          </p>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(-1)}
            leftIcon={<Icons.ArrowLeft size={15} />}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate("/")}
            leftIcon={<Icons.Home size={15} />}
          >
            Về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
};
