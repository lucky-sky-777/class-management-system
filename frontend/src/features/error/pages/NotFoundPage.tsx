import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { BrandMark } from "@shared/components/ui/BrandMark";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-paper)] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-5 animate-fade-up">
        <div className="flex justify-center">
          <BrandMark size={36} />
        </div>

        <p className="font-mono text-[13px] font-medium text-[var(--ink-3)] tabular-nums">
          Lỗi 404
        </p>

        <h1 className="text-[26px] font-semibold text-[var(--ink-1)] tracking-[-0.025em]">
          Không tìm thấy trang này
        </h1>

        <p className="text-[14px] text-[var(--ink-2)] leading-relaxed">
          Đường dẫn có thể đã thay đổi hoặc không còn tồn tại trên StudySpace.
        </p>

        <div className="pt-2 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-ui btn-ui-secondary"
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Quay lại</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn-ui btn-ui-primary"
          >
            <Home size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Về Khám phá</span>
          </button>
        </div>
      </div>
    </div>
  );
};
