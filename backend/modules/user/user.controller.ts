import { Request, Response, NextFunction } from "express";
import { setAuthCookies } from "../../utils/authCookies";
import { toHttpError } from "../../utils/appError";
import {
  loginUser,
  resendLoginOtp,
  resendOtp,
  signupUser,
  verifyLoginOtp,
  verifyOtp,
} from "./user.service";
import {
  LoginInput,
  ResendOtpInput,
  SignupInput,
  VerifyOtpInput,
} from "./user.types";

export async function signupHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await signupUser(req.body as SignupInput);

  result.match(
    (user) =>
      res.status(201).json({
        message: "Account created. Please verify the OTP sent to your email.",
        user,
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function verifyOtpHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await verifyOtp(req.body as VerifyOtpInput);

  result.match(
    (user) =>
      res.status(200).json({
        message: "Account verified successfully.",
        user,
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function resendOtpHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await resendOtp(req.body as ResendOtpInput);

  result.match(
    () =>
      res.status(200).json({
        message: "A new OTP has been sent to your email.",
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await loginUser(req.body as LoginInput);

  result.match(
    (user) =>
      res.status(200).json({
        message: "OTP sent to your email. Please verify to complete login.",
        user,
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function verifyLoginOtpHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await verifyLoginOtp(req.body as VerifyOtpInput);

  result.match(
    ({ user, tokens }) => {
      setAuthCookies(res, tokens);
      res.status(200).json({
        message: "Login successful.",
        user,
      });
    },
    (error) => next(toHttpError(error)),
  );
}

export async function resendLoginOtpHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await resendLoginOtp(req.body as ResendOtpInput);

  result.match(
    () =>
      res.status(200).json({
        message: "A new login OTP has been sent to your email.",
      }),
    (error) => next(toHttpError(error)),
  );
}
