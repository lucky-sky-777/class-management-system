import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { SegmentedControl } from "@/components/lg";

export const ClassLayout = () => {
  const { classId } = useParams<{ classId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = location.pathname.endsWith("/members") ? "members" : "document";

  const options = [
    { value: "document", label: "Tài liệu" },
    { value: "members", label: "Thành viên" },
  ];

  const handleTabChange = (value: string) => {
    if (!classId) return;
    navigate(`/class/${classId}/${value}`);
  };

  return (
    <div className="flex flex-col gap-app-gap">
      <div className="flex items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Mục trong lớp học"
          size="sm"
          options={options}
          value={activeTab}
          onChange={handleTabChange}
        />
      </div>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
