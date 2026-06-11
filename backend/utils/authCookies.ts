import { CookieOptions, Response } from "express";
import { config } from "../config/config";
import { AuthTokens } from "./jwt";

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

function parseExpiryToMs(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) {
    throw new Error(`Invalid JWT expiry format: ${expiry}`);
  }

  const value = Number(match[1]);
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
  };

  return value * multipliers[match[2]];
}

function authCookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "strict",
    maxAge,
    path: "/",
  };
}

export function setAuthCookies(res: Response, tokens: AuthTokens): void {
  res.cookie(
    ACCESS_TOKEN_COOKIE,
    tokens.accessToken,
    authCookieOptions(parseExpiryToMs(config.jwt.accessExpiresIn)),
  );

  res.cookie(
    REFRESH_TOKEN_COOKIE,
    tokens.refreshToken,
    authCookieOptions(parseExpiryToMs(config.jwt.refreshExpiresIn)),
  );
}
