import { Router } from "express";
import { validateBody } from "../../middleware/validate";
import {
  resendOtpHandler,
  signupHandler,
  verifyOtpHandler,
} from "./user.controller";
import {
  resendOtpSchema,
  signupSchema,
  verifyOtpSchema,
} from "./user.schema";

const router = Router();

router.post("/signup", validateBody(signupSchema), signupHandler);
router.post("/verify-otp", validateBody(verifyOtpSchema), verifyOtpHandler);
router.post("/resend-otp", validateBody(resendOtpSchema), resendOtpHandler);

export default router;
