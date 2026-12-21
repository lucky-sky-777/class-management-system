import { createBrowserRouter, Navigate } from "react-router-dom";
import {
  LoginPage,
  RegisterPage,
  OAuth2RedirectHandler,
  ChangePasswordPage,
} from "@features/auth";
import { HomePage } from "@features/home";
// Deprecated features (backend/domain/deprecated)
// import { ClassDiagram } from "@features/class-diagram";
// import { LeavePage } from "@features/leave";
import { NotFoundPage } from "@features/error";
import { ClassLayout } from "@shared/components/layout/ClassLayout";
// import { Emulation } from "@features/emulation";
// import { FundPage } from "@features/fund";
import { ProtectedRoute } from "./ProtectedRoute";
// import { ActivityPage } from "@features/activity";
import { MemberPage } from "@features/member";
import { EmptyLayout } from "@shared/components/layout/EmptyLayout";
import { HomePageNew } from "@features/home-search";
import { DocumentPage, DocumentViewerRoute } from "@features/document";
import { ProfilePage } from "@features/profile";
import { FavoritePage } from "@features/favorite";
import { FriendPage } from "@features/friend";
import { LandingPage } from "@features/landing";
import { RootGate } from "./RootGate";
/**
 * Global application router configuration using React Router
 */
export const router = createBrowserRouter([
  {
    path: "/landing",
    element: <LandingPage />,
    handle: {
      title: "Giới thiệu",
    },
  },
  {
    path: "/login",
    element: (
      <EmptyLayout>
        <LoginPage />
      </EmptyLayout>
    ),
    handle: {
      title: "Đăng nhập",
    },
  },
  {
    path: "/register",
    element: (
      <EmptyLayout>
        <RegisterPage />
      </EmptyLayout>
    ),
    handle: {
      title: "Đăng ký",
    },
  },
  {
    path: "/oauth2-signin-redirect",
    element: (
      <EmptyLayout>
        <OAuth2RedirectHandler />
      </EmptyLayout>
    ),
    handle: {
      title: "Đang chuyển hướng",
    },
  },
  {
    path: "/documents/:documentId",
    element: (
      <ProtectedRoute>
        <EmptyLayout>
          <DocumentViewerRoute />
        </EmptyLayout>
      </ProtectedRoute>
    ),
    handle: {
      title: "Xem tài liệu",
    },
  },
  {
    path: "/",
    element: <RootGate />,
    handle: {
      title: "Trang chủ",
    },
    children: [
      {
        index: true,
        element: <HomePageNew />, // Trang chủ mới
        handle: { title: "Trang chủ" },
      },
      {
        path: "groups",
        element: <HomePage />, //nhóm học (lớp học)
        handle: {
          title: "Nhóm học",
        },
      },
      {
        path: "favorites",
        element: <FavoritePage />,
        handle: {
          title: "Yêu thích",
        },
      },
      {
        path: "friends",
        element: <FriendPage />,
        handle: {
          title: "Bạn bè",
        },
      },
      {
        path: "profile",
        element: <ProfilePage />,
        handle: { title: "Hồ sơ cá nhân" },
      },
      {
        path: "profile/:userId",
        element: <ProfilePage />,
        handle: { title: "Hồ sơ thành viên" },
      },
      {
        path: "change-password",
        element: <ChangePasswordPage />,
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
          // Deprecated routes (backend/domain/deprecated)
          // {
          //   path: "diagram",
          //   element: <ClassDiagram />,
          //   handle: {
          //     title: "Sơ đồ lớp",
          //   },
          // },
          // {
          //   path: "absent",
          //   element: <LeavePage />,
          //   handle: {
          //     title: "Nghỉ phép",
          //   },
          // },
          // {
          //   path: "emulation",
          //   element: <Emulation />,
          //   handle: {
          //     title: "Thi đua",
          //   },
          // },
          // {
          //   path: "fund",
          //   element: <FundPage />,
          //   handle: {
          //     title: "Quỹ lớp",
          //   },
          // },
          // {
          //   path: "activity",
          //   element: <ActivityPage />,
          //   handle: {
          //     title: "Hoạt động",
          //   },
          // },
          {
            path: "document",
            element: <DocumentPage />,
            handle: {
              title: "Tài liệu",
            },
          },
          {
            path: "members",
            element: <MemberPage />,
            handle: {
              title: "Thành viên",
            },
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: (
      <EmptyLayout>
        <NotFoundPage />
      </EmptyLayout>
    ),
    handle: {
      title: "Không tìm thấy trang",
    },
  },
]);
