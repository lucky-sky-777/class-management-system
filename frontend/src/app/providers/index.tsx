import { useEffect, useRef, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { SmoothScroll, useLenis } from "@/components/lg";
import { useTheme } from "@/hooks/useTheme";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import {
  applyAppearanceSettings,
  useSystemSettings,
} from "@features/settings/systemSettings";
import { GlobalToast } from "@shared/components/ui/GlobalToast";
import { router } from "../router";
import { AppBootstrap } from "./AppBootstrap";

function RouteScrollReset() {
  const lenis = useLenis();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [pathname, setPathname] = useState(
    () => router.state.location.pathname,
  );
  const prevPathnameRef = useRef(router.state.location.pathname);

  const isLanding =
    pathname === "/landing" || (pathname === "/" && !isAuthenticated);

  useEffect(() => {
    if (!lenis) return;
    if (isLanding) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, isLanding]);

  useEffect(() => {
    return router.subscribe((state) => {
      const { pathname: nextPathname, hash } = state.location;
      if (prevPathnameRef.current === nextPathname) return;
      prevPathnameRef.current = nextPathname;
      setPathname(nextPathname);
      if (hash || state.historyAction === "POP") return;

      const nextIsLanding =
        nextPathname === "/landing" ||
        (nextPathname === "/" && !useAuthStore.getState().isAuthenticated);

      if (lenis && !nextIsLanding) {
        lenis.reset();
        lenis.scrollTo(0, { immediate: true, force: true });
      } else if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
    });
  }, [lenis]);

  return null;
}

/**
 * Global application provider wrapping MotionConfig, SmoothScroll, Router, global toasts, and user bootstrap.
 */
export const AppProvider = () => {
  const { settings } = useSystemSettings();
  const { theme } = useTheme();

  useEffect(() => {
    applyAppearanceSettings(settings);
  }, [settings, theme]);

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
      <SmoothScroll>
        <RouteScrollReset />
        <AppBootstrap>
          <RouterProvider router={router} />
          <GlobalToast />
        </AppBootstrap>
      </SmoothScroll>
    </MotionConfig>
  );
};
