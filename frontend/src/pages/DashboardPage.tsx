import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout } from "../features/auth/authSlice";
import { fetchSubscriptionStatus } from "../features/subscription/subscriptionSlice";
import { AppShell } from "../components/AppShell";

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const { subscription, status, error } = useAppSelector(
    (state) => state.subscription,
  );

  useEffect(() => {
    dispatch(fetchSubscriptionStatus());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  const isSubscribed =
    subscription?.subscriptionStatus === "active" ||
    subscription?.subscriptionStatus === "trialing";

  return (
    <AppShell title="Dashboard">
      <div className="card">
        <h2>Welcome, {user.name}</h2>
        <p>Email: {user.email}</p>
        <p>Account active: {user.isActive ? "Yes" : "No"}</p>
      </div>

      <div className="card">
        <h2>Subscription</h2>
        {status === "loading" && <p className="loading">Loading status...</p>}
        {error && <p className="error">{error}</p>}
        {subscription && (
          <>
            <p>Status: {subscription.subscriptionStatus}</p>
            <p>Plan: {subscription.planId ?? "None"}</p>
            {subscription.currentPeriodEnd && (
              <p>
                Renews: {new Date(subscription.currentPeriodEnd).toLocaleString()}
              </p>
            )}
          </>
        )}
        {!isSubscribed && (
          <p>
            No active subscription. <Link to="/plans">Choose a plan</Link>
          </p>
        )}
      </div>

      <button type="button" onClick={handleLogout}>
        Log out
      </button>
    </AppShell>
  );
}
