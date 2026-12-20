import { RouterProvider } from "react-router-dom";
import { SmoothScroll } from "@/components/lg";
import { router } from "../router";
import { AppBootstrap } from "./AppBootstrap";
import { GlobalToast } from "@shared/components/ui/GlobalToast";

/**
 * Global application provider wrapping SmoothScroll, Router, global toasts, and user bootstrap.
 */
export const AppProvider = () => {
  return (
    <SmoothScroll>
      <AppBootstrap>
        <RouterProvider router={router} />
        <GlobalToast />
      </AppBootstrap>
    </SmoothScroll>
  );
};
