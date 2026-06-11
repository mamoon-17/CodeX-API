import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import { appError, toHttpError } from "../utils/appError";
import { ACCESS_TOKEN_COOKIE } from "../utils/authCookies";
import { TokenPayload } from "../utils/jwt";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (!token) {
    next(toHttpError(appError("Authentication required", 401, "UNAUTHORIZED")));
    return;
  }

  try {
    const payload = jwt.verify(
      token,
      config.jwt.accessSecret,
    ) as TokenPayload;

    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    next(toHttpError(appError("Invalid or expired token", 401, "UNAUTHORIZED")));
  }
}
