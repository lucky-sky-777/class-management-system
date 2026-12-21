import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { router } from "../router";
import { AppBootstrap } from "./AppBootstrap";
import { queryClient } from "@services/query/queryClient";
import { GlobalToast } from "@shared/components/ui/GlobalToast";

export const AppProvider = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AppBootstrap>
        <RouterProvider router={router} />
        <GlobalToast />
      </AppBootstrap>
    </QueryClientProvider>
  );
};
