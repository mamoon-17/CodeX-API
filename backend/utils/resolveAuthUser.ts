import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import { AuthUser } from "../types/auth.types";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setAuthCookies,
} from "./authCookies";
import { generateAuthTokens, TokenPayload } from "./jwt";

export function resolveAuthUser(
  req: Request,
  res: Response,
): AuthUser | null {
  const accessToken = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (accessToken) {
    try {
      const payload = jwt.verify(
        accessToken,
        config.jwt.accessSecret,
      ) as TokenPayload;

      return { id: payload.sub, email: payload.email };
    } catch {
      // Fall through to refresh token.
    }
  }

  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
  if (!refreshToken) {
    return null;
  }

  try {
    const payload = jwt.verify(
      refreshToken,
      config.jwt.refreshSecret,
    ) as TokenPayload;
    const tokens = generateAuthTokens(payload.sub, payload.email);

    setAuthCookies(res, tokens);

    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}
