import { useLocation } from "react-router-dom";
import App from "@/App";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { LandingPage } from "@features/landing";
import { ProtectedRoute } from "./ProtectedRoute";

export const RootGate = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated && location.pathname === "/") {
    return <LandingPage />;
  }

  return (
    <ProtectedRoute>
      <App />
    </ProtectedRoute>
  );
};
