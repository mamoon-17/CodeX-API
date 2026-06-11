import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";

export function PaymentCancelPage() {
  return (
    <AppShell title="Payment cancelled">
      <p>Checkout was cancelled. No charge was made.</p>
      <p>
        <Link to="/plans">View plans</Link> · <Link to="/dashboard">Dashboard</Link>
      </p>
    </AppShell>
  );
}
