import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import { useAuth } from "./auth/useAuth";
import { Topbar } from "./components/TopBar";
import Sidebar from "./components/Sidebar";
import Login from "./components/LoginPage";
import RegisterPage from "./components/RegistrationPage";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Projects from "./pages/Projects";
import AddProject from "./pages/AddProject";
import AddTask from "./pages/AddTask";
import EditProject from "./pages/EditProject";
import ProjectTasks from "./pages/ProjectTasks";
import EditTask from "./pages/EditTask";
import { LivePage } from "./pages/LivePage";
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
function RegisterRoute() {
  const { state } = useAuth();

  if (state.status === "checking") {
    return <p className="p-5">Loading...</p>;
  }

  if (state.status === "loggedIn") {
    return <Navigate to="/" replace />;
  }

  return <RegisterPage />;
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
     <Route path="/live" element={<LivePage/>}/>
      <Route path="/register" element={<RegisterRoute />} />
       <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />

        <Route path="/projects" element={<Projects />} />

        <Route path="/add-project" element={<AddProject />} />

        <Route path="/projects/:projectId/add-task" element={<AddTask />} />
        <Route path="/projects/edit/:id" element={<EditProject />} />
        <Route path="/projects/:projectId/tasks" element={<ProjectTasks />} />
        <Route
          path="/projects/:projectId/tasks/edit/:taskId"
          element={<EditTask />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
