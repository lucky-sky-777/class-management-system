import { Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "@/App";
import { ProtectedRoute } from "./ProtectedRoute";
import { ClassLayout } from "@shared/components/layout/ClassLayout";
import { EmptyLayout } from "@shared/components/layout/EmptyLayout";
import { LoadingPanel } from "@shared/components/ui/States";
import {
  ActivityPage,
  ChangePasswordPage,
  ClassDiagram,
  DocumentPage,
  DocumentViewerRoute,
  Emulation,
  FavoritePage,
  FriendPage,
  FundPage,
  HomePage,
  HomePageNew,
  LeavePage,
  LoginPage,
  MemberPage,
  NotFoundPage,
  OAuth2RedirectHandler,
  ProfilePage,
  RegisterPage,
} from "./lazyPages";

const withSuspense = (node: ReactNode) => (
  <Suspense fallback={<LoadingPanel label="Đang tải trang…" />}>{node}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <EmptyLayout>{withSuspense(<LoginPage />)}</EmptyLayout>,
    handle: { title: "Đăng nhập" },
  },
  {
    path: "/register",
    element: <EmptyLayout>{withSuspense(<RegisterPage />)}</EmptyLayout>,
    handle: { title: "Đăng ký" },
  },
  {
    path: "/oauth2-signin-redirect",
    element: (
      <EmptyLayout>{withSuspense(<OAuth2RedirectHandler />)}</EmptyLayout>
    ),
    handle: { title: "Đang chuyển hướng" },
  },
  {
    path: "/documents/:documentId",
    element: (
      <ProtectedRoute>
        <EmptyLayout>{withSuspense(<DocumentViewerRoute />)}</EmptyLayout>
      </ProtectedRoute>
    ),
    handle: { title: "Xem tài liệu" },
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
    handle: { title: "Trang chủ" },
    children: [
      {
        index: true,
        element: withSuspense(<HomePageNew />),
        handle: { title: "Trang chủ" },
      },
      {
        path: "groups",
        element: withSuspense(<HomePage />),
        handle: { title: "Nhóm học" },
      },
      {
        path: "favorites",
        element: withSuspense(<FavoritePage />),
        handle: { title: "Yêu thích" },
      },
      {
        path: "friends",
        element: withSuspense(<FriendPage />),
        handle: { title: "Bạn bè" },
      },
      {
        path: "profile",
        element: withSuspense(<ProfilePage />),
        handle: { title: "Hồ sơ cá nhân" },
      },
      {
        path: "profile/:userId",
        element: withSuspense(<ProfilePage />),
        handle: { title: "Hồ sơ thành viên" },
      },
      {
        path: "change-password",
        element: withSuspense(<ChangePasswordPage />),
        handle: { title: "Đổi mật khẩu" },
      },
      {
        path: "class/:classId",
        element: <ClassLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="document" replace />,
          },
          {
            path: "diagram",
            element: withSuspense(<ClassDiagram />),
            handle: { title: "Sơ đồ lớp" },
          },
          {
            path: "absent",
            element: withSuspense(<LeavePage />),
            handle: { title: "Nghỉ phép" },
          },
          {
            path: "emulation",
            element: withSuspense(<Emulation />),
            handle: { title: "Thi đua" },
          },
          {
            path: "fund",
            element: withSuspense(<FundPage />),
            handle: { title: "Quỹ lớp" },
          },
          {
            path: "activity",
            element: withSuspense(<ActivityPage />),
            handle: { title: "Hoạt động" },
          },
          {
            path: "document",
            element: withSuspense(<DocumentPage />),
            handle: { title: "Tài liệu" },
          },
          {
            path: "members",
            element: withSuspense(<MemberPage />),
            handle: { title: "Thành viên" },
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <EmptyLayout>{withSuspense(<NotFoundPage />)}</EmptyLayout>,
    handle: { title: "Không tìm thấy trang" },
  },
]);
