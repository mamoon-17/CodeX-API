import { z } from "zod";
import {
  resendOtpSchema,
  signupSchema,
  verifyOtpSchema,
} from "./user.schema";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
};

export type SignupInput = z.infer<typeof signupSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
