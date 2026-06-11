import { Link } from "react-router-dom";
import { useAppSelector } from "../app/hooks";

type AppShellProps = {
  title: string;
  children: React.ReactNode;
};

export function AppShell({ title, children }: AppShellProps) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <div className="page">
      <header className="header">
        <h1>{title}</h1>
        <nav className="nav">
          {user ? (
            <Link to="/dashboard">Dashboard</Link>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          )}
          <Link to="/plans">Plans</Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
