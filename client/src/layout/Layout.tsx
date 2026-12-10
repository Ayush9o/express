import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { Topbar } from "../components/TopBar";

function Layout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Topbar />

      <div className="flex">
        <Sidebar />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
