import { Suspense, lazy } from "react";
import { LoadingState } from "@shared/components/ui";

const LazyLandingPage = lazy(() =>
  import("@features/landing/pages/LandingPage").then((m) => ({
    default: m.LandingPage,
  })),
);

const LazyDocumentViewerRoute = lazy(() =>
  import("@features/document/pages/DocumentViewerRoute").then((m) => ({
    default: m.DocumentViewerRoute,
  })),
);

const LazySettingsPage = lazy(() =>
  import("@features/settings/pages/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[40dvh] items-center justify-center p-6">
      <LoadingState label="Đang tải trang…" />
    </div>
  );
}

export function LandingPageRoute() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <LazyLandingPage />
    </Suspense>
  );
}

export function DocumentViewerPageRoute() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <LazyDocumentViewerRoute />
    </Suspense>
  );
}

export function SettingsPageRoute() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <LazySettingsPage />
    </Suspense>
  );
}
