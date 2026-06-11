import { Request, Response, NextFunction } from "express";
import { appError, toHttpError } from "../utils/appError";
import { resolveAuthUser } from "../utils/resolveAuthUser";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const user = resolveAuthUser(req, res);

  if (!user) {
    next(toHttpError(appError("Authentication required", 401, "UNAUTHORIZED")));
    return;
  }

  req.user = user;
  next();
}
