import { Router } from "express";
import { optionalAuthenticate } from "../../middleware/optionalAuthenticate";
import { validateBody } from "../../middleware/validate";
import {
  getMeHandler,
  loginHandler,
  refreshSessionHandler,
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
router.post("/refresh", refreshSessionHandler);
router.get("/me", optionalAuthenticate, getMeHandler);

export default router;
