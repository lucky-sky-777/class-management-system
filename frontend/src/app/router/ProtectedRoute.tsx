import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { LandingPage } from "@features/landing";
import { NotFoundPage } from "@features/error";
import { EmptyLayout } from "@shared/components/layout/EmptyLayout";
import { isResourceId } from "./params";
import { paths } from "./paths";

export const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { pathname } = useLocation();
  const { classId, folderId, documentId, userId } = useParams();

  if (!isAuthenticated) {
    if (pathname === paths.home) return <LandingPage />;
    return <Navigate to={paths.login} replace />;
  }

  // Reject malformed IDs before mounting pages or expanding legacy URLs.
  const invalidId = [classId, folderId, documentId, userId].some(
    (id) => id !== undefined && !isResourceId(id),
  );
  if (invalidId) {
    return (
      <EmptyLayout title="Không tìm thấy trang">
        <NotFoundPage />
      </EmptyLayout>
    );
  }

  return <Outlet />;
};
