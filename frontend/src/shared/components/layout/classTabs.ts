import { classDocumentsPath, classMembersPath } from "@app/router/paths";
import { Icons } from "@shared/components/icons";

export const classTabs = [
  { id: "documents", label: "Tài liệu", icon: Icons.Folder, path: classDocumentsPath },
  { id: "members", label: "Thành viên", icon: Icons.Users, path: classMembersPath },
];
