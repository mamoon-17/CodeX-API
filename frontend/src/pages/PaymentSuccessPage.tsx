import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchMe, refreshSession } from "../features/auth/authSlice";
import {
  confirmCheckout,
  fetchSubscriptionStatus,
} from "../features/subscription/subscriptionSlice";
import { AppShell } from "../components/AppShell";

const ACTIVE = new Set(["active", "trialing"]);
const MAX_POLLS = 10;
const POLL_INTERVAL_MS = 1500;

export function PaymentSuccessPage() {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { subscription, error } = useAppSelector((state) => state.subscription);
  const [polling, setPolling] = useState(true);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let count = 0;
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const isActiveStatus = (status: string) => ACTIVE.has(status);

    const poll = async () => {
      const result = await dispatch(fetchSubscriptionStatus());
      count += 1;

      if (cancelled) return;

      if (
        fetchSubscriptionStatus.fulfilled.match(result) &&
        isActiveStatus(result.payload.subscriptionStatus)
      ) {
        setPolling(false);
        return;
      }

      if (count >= MAX_POLLS) {
        setPolling(false);
        setTimedOut(true);
        return;
      }

      timeoutId = setTimeout(poll, POLL_INTERVAL_MS);
    };

    const run = async () => {
      if (sessionId) {
        const confirmResult = await dispatch(confirmCheckout(sessionId));

        if (cancelled) return;

        if (
          confirmCheckout.fulfilled.match(confirmResult) &&
          isActiveStatus(confirmResult.payload.subscriptionStatus)
        ) {
          await dispatch(refreshSession());
          dispatch(fetchMe());
          setPolling(false);
          return;
        }
      }

      await poll();
    };

    run();

    return () => {
      cancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [dispatch, sessionId]);

  const isActive =
    subscription && ACTIVE.has(subscription.subscriptionStatus);

  return (
    <AppShell title="Payment successful">
      {polling && <p className="loading">Confirming your subscription...</p>}
      {isActive && (
        <>
          <p className="message">
            Subscription active{subscription.planId ? ` (${subscription.planId})` : ""}.
          </p>
          <Link to="/dashboard">Go to dashboard</Link>
        </>
      )}
      {timedOut && !isActive && (
        <>
          <p className="error">
            Payment received but subscription is still processing. Check your dashboard shortly.
          </p>
          <Link to="/dashboard">Go to dashboard</Link>
        </>
      )}
      {error && <p className="error">{error}</p>}
    </AppShell>
  );
}
