import { z } from "zod";
import {
  loginSchema,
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
export type LoginInput = z.infer<typeof loginSchema>;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type LoginAuthResult = {
  user: PublicUser;
  tokens: AuthTokens;
};
