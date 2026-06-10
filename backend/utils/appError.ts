import { AppError, AppErrorCode } from "../types/appError.types";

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
    typeof (err as HttpError).code === "string"
  );
}
