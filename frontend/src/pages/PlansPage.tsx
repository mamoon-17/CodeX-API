import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchPlans, startCheckout } from "../features/subscription/subscriptionSlice";
import { AppShell } from "../components/AppShell";

export function PlansPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const { plans, status, error, checkoutLoading } = useAppSelector(
    (state) => state.subscription,
  );

  useEffect(() => {
    dispatch(fetchPlans());
  }, [dispatch]);

  const handleSubscribe = (planId: string) => {
    if (!user) {
      navigate("/login");
      return;
    }
    dispatch(startCheckout(planId));
  };

  return (
    <AppShell title="Subscription plans">
      {status === "loading" && <p className="loading">Loading plans...</p>}
      {error && <p className="error">{error}</p>}
      <div className="cards">
        {plans.map((plan) => (
          <div key={plan.id} className="card">
            <h2>{plan.name}</h2>
            <p>{plan.description}</p>
            <button
              type="button"
              onClick={() => handleSubscribe(plan.id)}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? "Redirecting..." : "Subscribe"}
            </button>
          </div>
        ))}
      </div>
      {!user && (
        <p>
          <Link to="/login">Log in</Link> to subscribe.
        </p>
      )}
    </AppShell>
  );
}
