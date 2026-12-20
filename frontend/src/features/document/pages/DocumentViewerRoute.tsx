import { useParams, useNavigate } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { Button, EmptyState } from "@shared/components/ui";

export const DocumentViewerRoute = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();

  const handleClose = () => {
    if (window.opener) {
      window.close();
      return;
    }
    navigate("/", { replace: true });
  };

  if (!documentId) {
    return (
      <div className="min-h-screen min-h-dvh flex items-center justify-center p-6 bg-[var(--bg-paper)]">
        <EmptyState
          icon={<FileQuestion size={24} />}
          title="Không tìm thấy tài liệu"
          description="Đường dẫn tài liệu không hợp lệ hoặc đã thiếu mã định danh."
          action={
            <Button variant="primary" onClick={() => navigate("/", { replace: true })}>
              Về trang chủ
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <DocumentViewerModal
      isOpen={true}
      onClose={handleClose}
      documentId={documentId}
    />
  );
};
