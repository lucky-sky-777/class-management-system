import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@shared/components/ui/Button";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100svh] bg-[var(--bg-paper)] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-5">
        <p className="text-[64px] font-semibold text-[var(--ink-4)] leading-none tracking-[-0.04em] tabular-nums select-none">
          404
        </p>
        <div className="space-y-1.5">
          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
            Không tìm thấy trang
          </h1>
          <p className="text-[14px] text-[var(--ink-2)] leading-6">
            Đường dẫn bạn truy cập không tồn tại hoặc đã được chuyển vị trí.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} aria-hidden="true" />
            Quay lại
          </Button>
          <Button variant="accent" onClick={() => navigate("/")}>
            <Home size={16} aria-hidden="true" />
            Về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
};
