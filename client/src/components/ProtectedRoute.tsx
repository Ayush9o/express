import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth";

export function ProtectedRoute() {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === "checking") {
    return "Loading.............";
  }

  if (state.status === "loggedOut") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
