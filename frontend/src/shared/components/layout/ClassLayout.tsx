import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { SegmentedControl } from "@/components/lg";

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab = location.pathname.endsWith("/members")
    ? "members"
    : "document";

  return (
    <div className="space-y-app-gap">
      <div className="flex items-center justify-between gap-app-gap">
        <SegmentedControl
          aria-label="Điều hướng lớp học"
          size="sm"
          value={currentTab}
          onChange={(next) => navigate(`/class/${classId}/${next}`)}
          options={[
            { value: "document", label: "Tài liệu" },
            { value: "members", label: "Thành viên" },
          ]}
        />
      </div>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
