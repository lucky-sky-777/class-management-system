import { MainLayout } from "@shared/components/layout/MainLayout";
import { Outlet } from "react-router-dom";
import { usePageTitle } from "@shared/hooks/usePageTitle";

function App() {
  usePageTitle();

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

export default App;
