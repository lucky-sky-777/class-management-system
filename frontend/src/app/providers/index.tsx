import { RouterProvider } from "react-router-dom";
import { router } from "../router";
import { AppBootstrap } from "./AppBootstrap";
import { ToastContainer } from "react-toastify";
import { GlobalToast } from "@shared/components/ui/GlobalToast";
import { useUIStore } from "@app/store/useUIStore";

/**
 * Global application provider wrapping Router, global toasts, and user bootstrap.
 */
export const AppProvider = () => {
  const theme = useUIStore((state) => state.theme);

  return (
    <AppBootstrap>
      <RouterProvider router={router} />
      <GlobalToast />
      <ToastContainer
        theme={theme}
        position="bottom-right"
        autoClose={3500}
        closeOnClick
        pauseOnHover
      />
    </AppBootstrap>
  );
};
