import { Navigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";

export function HomeRedirect() {
  const { user, status } = useAppSelector((state) => state.auth);

  if (status === "loading") {
    return <p className="loading">Loading...</p>;
  }

  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}
