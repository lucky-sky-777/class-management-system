import { useParams, useNavigate } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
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
    navigate(paths.home, { replace: true });
  };

  if (!documentId) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas p-6">
        <EmptyState
          icon={<Icons.Document size={22} />}
          title="Không tìm thấy tài liệu"
          description="Đường dẫn tài liệu không hợp lệ hoặc đã thiếu mã định danh."
          action={
            <Button variant="primary" onClick={() => navigate(paths.home, { replace: true })}>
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
