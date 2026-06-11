export const APP_ERROR_CODES = [
  "VALIDATION_ERROR",
  "EMAIL_EXISTS",
  "PENDING_VERIFICATION",
  "INVALID_CREDENTIALS",
  "INVALID_OTP",
  "OTP_EXPIRED",
  "ALREADY_ACTIVE",
  "OTP_ALREADY_USED",
  "INVALID_PLAN",
  "ALREADY_SUBSCRIBED",
  "STRIPE_ERROR",
  "UNAUTHORIZED",
  "INTERNAL_ERROR",
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export type AppError = {
  message: string;
  statusCode: number;
  code: AppErrorCode;
};
