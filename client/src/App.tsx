import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import { useAuth } from "./auth/useAuth";
import { Topbar } from "./components/TopBar";
import Sidebar from "./components/Sidebar";
import Login from "./components/LoginPage";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import AddProject from "./pages/AddProject";
import AddTask from "./pages/AddTask";
import EditProject from "./pages/EditProject";
import ProjectTasks from "./pages/ProjectTasks";

function LoginPage() {
  const { state } = useAuth();

  if (state.status === "checking") {
    return <p className="p-5">Loading...</p>;
  }

  if (state.status === "loggedIn") {
    return <Navigate to="/" replace />;
  }

  return <Login />;
}
function ProtectedLayout() {
  const { state } = useAuth();

  if (state.status === "checking") {
    return <p className="p-5">Loading...</p>;
  }

  if (state.status === "loggedOut") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Topbar />

      <div className="flex">
        <Sidebar />

        <main className="flex-1 min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />

        <Route path="/projects" element={<Projects />} />

        <Route path="/add-project" element={<AddProject />} />

        <Route path="/projects/:projectId/add-task" element={<AddTask />} />
        <Route path="/projects/edit/:id" element={<EditProject />} />
        <Route path="/projects/:projectId/tasks" element={<ProjectTasks />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
