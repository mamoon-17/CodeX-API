import { Request, Response, NextFunction } from "express";
import { toHttpError } from "../../utils/appError";
import { resendOtp, signupUser, verifyOtp } from "./user.service";
import {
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
