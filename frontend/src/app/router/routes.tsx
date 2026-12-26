import type { RouteObject } from "react-router-dom";
import App from "@/App";
import {
  ChangePasswordPage,
  LoginPage,
  OAuth2RedirectHandler,
  RegisterPage,
} from "@features/auth";
import { DocumentPage } from "@features/document";
import { NotFoundPage } from "@features/error";
import { FavoritePage } from "@features/favorite";
import { FriendPage } from "@features/friend";
import { HomePage as ClassesPage } from "@features/home";
import { HomePage, DocumentsPage } from "@features/home-search";
import { MemberPage } from "@features/member";
import { ProfilePage } from "@features/profile";
import { ClassLayout } from "@shared/components/layout/ClassLayout";
import { EmptyLayout } from "@shared/components/layout/EmptyLayout";
import {
  DocumentViewerPageRoute,
  LandingPageRoute,
  SettingsPageRoute,
} from "./lazyRoutes";
import { ProtectedRoute } from "./ProtectedRoute";
import { RouteRedirect } from "./RouteRedirect";
import { paths, patterns } from "./paths";

const classRoutes: RouteObject = {
  id: "classes",
  path: paths.classes,
  handle: { title: "Nhóm học" },
  children: [
    { id: "class-list", index: true, Component: ClassesPage },
    {
      id: "class",
      path: patterns.classDetail,
      Component: ClassLayout,
      children: [
        { id: "class-index", index: true, element: <RouteRedirect to={patterns.classDocuments} /> },
        {
          id: "class-documents",
          path: patterns.classDocuments,
          Component: DocumentPage,
          handle: { title: "Tài liệu" },
        },
        {
          id: "class-folder",
          path: patterns.classFolder,
          Component: DocumentPage,
          handle: { title: "Tài liệu" },
        },
        {
          id: "class-members",
          path: patterns.classMembers,
          Component: MemberPage,
          handle: { title: "Thành viên" },
        },
      ],
    },
  ],
};

const profileRoutes: RouteObject = {
  id: "profile",
  path: paths.profile,
  handle: { title: "Hồ sơ cá nhân" },
  children: [
    { id: "my-profile", index: true, Component: ProfilePage },
    {
      id: "password",
      path: paths.password,
      Component: ChangePasswordPage,
      handle: { title: "Đổi mật khẩu" },
    },
  ],
};

const legacyRoutes: RouteObject[] = [
  { path: "/groups", element: <RouteRedirect to={paths.classes} /> },
  { path: "/class/:classId", element: <RouteRedirect to={patterns.classDocuments} /> },
  { path: "/class/:classId/document", element: <RouteRedirect to={patterns.classDocuments} /> },
  { path: "/class/:classId/members", element: <RouteRedirect to={patterns.classMembers} /> },
  { path: "/profile/:userId", element: <RouteRedirect to={patterns.userProfile} /> },
  { path: "/change-password", element: <RouteRedirect to={paths.password} /> },
];

export const routes: RouteObject[] = [
  {
    id: "landing",
    path: paths.landing,
    Component: LandingPageRoute,
    handle: { title: "Giới thiệu" },
  },
  {
    id: "public",
    Component: EmptyLayout,
    children: [
      {
        id: "login",
        path: paths.login,
        Component: LoginPage,
        handle: { title: "Đăng nhập" },
      },
      {
        id: "register",
        path: paths.register,
        Component: RegisterPage,
        handle: { title: "Đăng ký" },
      },
      {
        id: "oauth-callback",
        path: paths.oauthCallback,
        Component: OAuth2RedirectHandler,
        handle: { title: "Đang chuyển hướng" },
      },
      {
        id: "not-found",
        path: "*",
        Component: NotFoundPage,
        handle: { title: "Không tìm thấy trang" },
      },
    ],
  },
  {
    id: "protected",
    Component: ProtectedRoute,
    children: [
      {
        id: "viewer",
        Component: EmptyLayout,
        children: [
          {
            id: "document",
            path: patterns.document,
            Component: DocumentViewerPageRoute,
            handle: { title: "Xem tài liệu" },
          },
        ],
      },
      {
        id: "app",
        path: paths.home,
        Component: App,
        children: [
          {
            id: "home",
            index: true,
            Component: HomePage,
            handle: { title: "Trang chủ", breadcrumb: "Trang chủ" },
          },
          {
            id: "documents",
            path: paths.documents,
            Component: DocumentsPage,
            handle: { title: "Tài liệu", breadcrumb: "Tài liệu" },
          },
          classRoutes,
          {
            id: "favorites",
            path: paths.favorites,
            Component: FavoritePage,
            handle: { title: "Yêu thích", breadcrumb: "Đã lưu" },
          },
          {
            id: "friends",
            path: paths.friends,
            Component: FriendPage,
            handle: { title: "Bạn bè", breadcrumb: "Cộng đồng" },
          },
          {
            id: "settings",
            path: paths.settings,
            Component: SettingsPageRoute,
            handle: { title: "Cài đặt hệ thống", breadcrumb: "Cài đặt" },
          },
          profileRoutes,
          {
            id: "user-profile",
            path: patterns.userProfile,
            Component: ProfilePage,
            handle: { title: "Hồ sơ thành viên" },
          },
        ],
      },
      ...legacyRoutes,
    ],
  },
];
