import { Navigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";

type ProtectedRouteProps = {
  children: React.ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, status } = useAppSelector((state) => state.auth);

  if (user) {
    return <>{children}</>;
  }

  if (status === "loading") {
    return <p className="loading">Loading...</p>;
  }

  return <Navigate to="/login" replace />;
}
