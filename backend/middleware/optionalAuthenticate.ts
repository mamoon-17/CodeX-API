import { Request, Response, NextFunction } from "express";
import { resolveAuthUser } from "../utils/resolveAuthUser";

export function optionalAuthenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const user = resolveAuthUser(req, res);

  if (user) {
    req.user = user;
  }

  next();
}
