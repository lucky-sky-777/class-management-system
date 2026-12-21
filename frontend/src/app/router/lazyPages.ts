import { lazy } from "react";

export const LoginPage = lazy(() =>
  import("@features/auth/pages/LoginPage").then((m) => ({
    default: m.LoginPage,
  })),
);
export const RegisterPage = lazy(() =>
  import("@features/auth/pages/RegisterPage").then((m) => ({
    default: m.RegisterPage,
  })),
);
export const OAuth2RedirectHandler = lazy(() =>
  import("@features/auth/pages/OAuth2RedirectHandler").then((m) => ({
    default: m.OAuth2RedirectHandler,
  })),
);
export const ChangePasswordPage = lazy(() =>
  import("@features/auth/pages/ChangePasswordPage").then((m) => ({
    default: m.ChangePasswordPage,
  })),
);
export const HomePageNew = lazy(() =>
  import("@features/home-search").then((m) => ({ default: m.HomePageNew })),
);
export const HomePage = lazy(() =>
  import("@features/home").then((m) => ({ default: m.HomePage })),
);
export const FavoritePage = lazy(() =>
  import("@features/favorite").then((m) => ({ default: m.FavoritePage })),
);
export const FriendPage = lazy(() =>
  import("@features/friend").then((m) => ({ default: m.FriendPage })),
);
export const ProfilePage = lazy(() =>
  import("@features/profile").then((m) => ({ default: m.ProfilePage })),
);
export const DocumentPage = lazy(() =>
  import("@features/document").then((m) => ({ default: m.DocumentPage })),
);
export const DocumentViewerRoute = lazy(() =>
  import("@features/document").then((m) => ({
    default: m.DocumentViewerRoute,
  })),
);
export const MemberPage = lazy(() =>
  import("@features/member").then((m) => ({ default: m.MemberPage })),
);
export const ClassDiagram = lazy(() =>
  import("@features/class-diagram").then((m) => ({ default: m.ClassDiagram })),
);
export const LeavePage = lazy(() =>
  import("@features/leave").then((m) => ({ default: m.LeavePage })),
);
export const Emulation = lazy(() =>
  import("@features/emulation").then((m) => ({ default: m.Emulation })),
);
export const FundPage = lazy(() =>
  import("@features/fund").then((m) => ({ default: m.FundPage })),
);
export const ActivityPage = lazy(() =>
  import("@features/activity").then((m) => ({ default: m.ActivityPage })),
);
export const NotFoundPage = lazy(() =>
  import("@features/error").then((m) => ({ default: m.NotFoundPage })),
);
