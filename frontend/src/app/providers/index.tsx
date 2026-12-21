import { RouterProvider } from "react-router-dom";
import { router } from "../router";
import { AppBootstrap } from "./AppBootstrap";
import { GlobalToast } from "@shared/components/ui/GlobalToast";

/**
 * Global application provider wrapping Router, global toasts, and user bootstrap.
 */
export const AppProvider = () => {
  return (
    <AppBootstrap>
      <RouterProvider router={router} />
      <GlobalToast />
    </AppBootstrap>
  );
};
