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
  import("@features/home-search/pages/HomePageNew").then((m) => ({
    default: m.HomePageNew,
  })),
);
export const HomePage = lazy(() =>
  import("@features/home/pages/HomePage").then((m) => ({
    default: m.HomePage,
  })),
);
export const FavoritePage = lazy(() =>
  import("@features/favorite/pages/FavoritePage").then((m) => ({
    default: m.FavoritePage,
  })),
);
export const FriendPage = lazy(() =>
  import("@features/friend/pages/FriendPage").then((m) => ({
    default: m.FriendPage,
  })),
);
export const ProfilePage = lazy(() =>
  import("@features/profile/pages/ProfilePage").then((m) => ({
    default: m.ProfilePage,
  })),
);
export const DocumentPage = lazy(() =>
  import("@features/document/pages/DocumentPage").then((m) => ({
    default: m.DocumentPage,
  })),
);
export const DocumentViewerRoute = lazy(() =>
  import("@features/document/pages/DocumentViewerRoute").then((m) => ({
    default: m.DocumentViewerRoute,
  })),
);
export const MemberPage = lazy(() =>
  import("@features/member/pages/MemberPage").then((m) => ({
    default: m.MemberPage,
  })),
);
export const ClassDiagram = lazy(() =>
  import("@features/class-diagram/pages/ClassDiagram").then((m) => ({
    default: m.ClassDiagram,
  })),
);
export const LeavePage = lazy(() =>
  import("@features/leave/pages/LeavePage").then((m) => ({
    default: m.LeavePage,
  })),
);
export const Emulation = lazy(() =>
  import("@features/emulation/pages/Emulation").then((m) => ({
    default: m.Emulation,
  })),
);
export const FundPage = lazy(() =>
  import("@features/fund/pages/FundPage").then((m) => ({
    default: m.FundPage,
  })),
);
export const ActivityPage = lazy(() =>
  import("@features/activity/pages/ActivityPage").then((m) => ({
    default: m.ActivityPage,
  })),
);
export const NotFoundPage = lazy(() =>
  import("@features/error/pages/NotFoundPage").then((m) => ({
    default: m.NotFoundPage,
  })),
);
