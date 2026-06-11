import {
  APP_ERROR_CODES,
  AppError,
  AppErrorCode,
} from "../types/appError.types";

const errorCodeSet = new Set<string>(APP_ERROR_CODES);

export function isAppErrorCode(code: unknown): code is AppErrorCode {
  return typeof code === "string" && errorCodeSet.has(code);
}

export function appError(
  message: string,
  statusCode: number,
  code: AppErrorCode,
): AppError {
  return { message, statusCode, code };
}

export type HttpError = Error & AppError;

export function toHttpError(error: AppError): HttpError {
  const err = new Error(error.message) as HttpError;
  err.statusCode = error.statusCode;
  err.code = error.code;
  return err;
}

export function isHttpError(err: unknown): err is HttpError {
  return (
    err instanceof Error &&
    typeof (err as HttpError).statusCode === "number" &&
    isAppErrorCode((err as HttpError).code)
  );
}
