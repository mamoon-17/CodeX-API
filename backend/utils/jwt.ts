import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../config/config";

export type TokenPayload = {
  sub: string;
  email: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export function generateAuthTokens(
  userId: string,
  email: string,
): AuthTokens {
  const payload: TokenPayload = { sub: userId, email };

  const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn as SignOptions["expiresIn"],
  });

  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn as SignOptions["expiresIn"],
  });

  return { accessToken, refreshToken };
}
