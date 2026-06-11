import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppBootstrap } from "./components/AppBootstrap";
import { HomeRedirect } from "./components/HomeRedirect";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { PaymentCancelPage } from "./pages/PaymentCancelPage";
import { PaymentSuccessPage } from "./pages/PaymentSuccessPage";
import { PlansPage } from "./pages/PlansPage";
import { SignupPage } from "./pages/SignupPage";
import { VerifyLoginOtpPage } from "./pages/VerifyLoginOtpPage";
import { VerifySignupOtpPage } from "./pages/VerifySignupOtpPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AppBootstrap>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signup/verify-otp" element={<VerifySignupOtpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/verify-otp" element={<VerifyLoginOtpPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/payment/success" element={<PaymentSuccessPage />} />
          <Route path="/payment/cancel" element={<PaymentCancelPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AppBootstrap>
    </BrowserRouter>
  );
}

export default App;
