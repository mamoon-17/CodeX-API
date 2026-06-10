export type AppError = {
  message: string;
  statusCode: number;
  code: string;
};

export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "EMAIL_EXISTS"
  | "PENDING_VERIFICATION"
  | "INVALID_OTP"
  | "OTP_EXPIRED"
  | "ALREADY_ACTIVE"
  | "OTP_ALREADY_USED"
  | "INTERNAL_ERROR";
