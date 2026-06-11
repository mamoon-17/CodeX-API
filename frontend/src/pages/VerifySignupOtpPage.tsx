import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { resendSignupOtp, verifySignupOtp } from "../features/auth/authSlice";
import { AppShell } from "../components/AppShell";

export function VerifySignupOtpPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { pendingEmail, status, error, message } = useAppSelector(
    (state) => state.auth,
  );
  const [otp, setOtp] = useState("");

  if (!pendingEmail) {
    return <Navigate to="/signup" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await dispatch(
      verifySignupOtp({ email: pendingEmail, otp }),
    );
    if (verifySignupOtp.fulfilled.match(result)) {
      navigate("/login");
    }
  };

  const handleResend = () => {
    dispatch(resendSignupOtp(pendingEmail));
  };

  return (
    <AppShell title="Verify signup OTP">
      <p>Enter the OTP sent to {pendingEmail}</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          OTP
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        {message && <p className="message">{message}</p>}
        <button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Verifying..." : "Verify"}
        </button>
        <button type="button" onClick={handleResend} disabled={status === "loading"}>
          Resend OTP
        </button>
      </form>
      <p>
        <Link to="/signup">Back to signup</Link>
      </p>
    </AppShell>
  );
}
