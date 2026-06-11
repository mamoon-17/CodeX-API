import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  loginHandler,
  resendLoginOtpHandler,
  resendOtpHandler,
  signupHandler,
  verifyLoginOtpHandler,
  verifyOtpHandler,
} from "./user.controller";
import {
  loginSchema,
  resendOtpSchema,
  signupSchema,
  verifyOtpSchema,
} from "./user.schema";

const router = Router();

router.post("/signup", validateBody(signupSchema), signupHandler);
router.post("/verify-otp", validateBody(verifyOtpSchema), verifyOtpHandler);
router.post("/resend-otp", validateBody(resendOtpSchema), resendOtpHandler);
router.post("/login", validateBody(loginSchema), loginHandler);
router.post(
  "/verify-login-otp",
  validateBody(verifyOtpSchema),
  verifyLoginOtpHandler,
);
router.post(
  "/resend-login-otp",
  validateBody(resendOtpSchema),
  resendLoginOtpHandler,
);

export default router;
