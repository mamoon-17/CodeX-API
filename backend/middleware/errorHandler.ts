import { Request, Response, NextFunction } from "express";
import { isHttpError } from "../utils/appError";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (!isHttpError(err) || err.statusCode >= 500) {
    console.error(err);
  }

  if (res.headersSent) {
    return;
  }

  if (isHttpError(err)) {
    res.status(err.statusCode).json({ error: err.message, code: err.code });
    return;
  }

  res.status(500).json({ error: err.message, code: "INTERNAL_ERROR" });
}
