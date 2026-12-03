import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@shared/components/Button";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-[var(--bg-paper)] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6 animate-fade-up">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--primary-fill)] border border-[var(--primary-border)] text-[var(--primary-text)] text-xs font-mono font-semibold tracking-wider uppercase">
          Lỗi 404
        </div>

        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
            Trang này không tồn tại
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
            Đường dẫn bạn đang truy cập đã bị thay đổi hoặc không còn tồn tại
            trong hệ thống EduAdmin.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeft size={16} />}
            className="w-full sm:w-auto"
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate("/")}
            leftIcon={<Home size={16} />}
            className="w-full sm:w-auto"
          >
            Về trang chủ
          </Button>
        </div>

        <div className="pt-8">
          <div className="h-px bg-[var(--rule)] max-w-[60px] mx-auto" />
          <p className="mt-4 text-[11px] font-semibold text-[var(--ink-3)] uppercase tracking-widest">
            EduAdmin
          </p>
        </div>
      </div>
    </div>
  );
};
