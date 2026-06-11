import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Result, ok, err } from "neverthrow";
import { Repository } from "typeorm";
import { config } from "../../config/config";
import { getDataSource } from "../../datasource";
import { sendOtpEmail } from "../../services/email.service";
import { AppError } from "../../types/appError.types";
import { appError } from "../../utils/appError";
import { generateAuthTokens, TokenPayload } from "../../utils/jwt";
import { generateOtp, hashOtp, isOtpMatch } from "../../utils/otp";
import { AuthUser } from "../../types/auth.types";
import { User } from "./user.entity";
import {
  LoginAuthResult,
  LoginInput,
  PublicUser,
  ResendOtpInput,
  SignupInput,
  VerifyOtpInput,
} from "./user.types";

function getUserRepo(): Result<Repository<User>, AppError> {
  try {
    const ds = getDataSource();
    if (!ds.isInitialized) {
      return err(appError("Database not initialized", 500, "INTERNAL_ERROR"));
    }
    return ok(ds.getRepository(User));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(appError(message, 500, "INTERNAL_ERROR"));
  }
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
  };
}

function createOtpExpiry(): Date {
  return new Date(Date.now() + config.otpExpiryMinutes * 60 * 1000);
}

async function sendOtpToUser(
  user: User,
  otp: string,
): Promise<Result<void, AppError>> {
  const emailResult = await sendOtpEmail(user.email, otp);
  if (emailResult.isErr()) {
    return err(appError(emailResult.error, 500, "INTERNAL_ERROR"));
  }
  return ok(undefined);
}

export async function signupUser(
  input: SignupInput,
): Promise<Result<PublicUser, AppError>> {
  const { name, email, password } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const existing = await repo.findOne({ where: { email } });
    if (existing) {
      if (!existing.isActive) {
        return err(
          appError(
            "Email already registered. Verify your account or resend OTP.",
            409,
            "PENDING_VERIFICATION",
          ),
        );
      }
      return err(appError("Email already registered", 409, "EMAIL_EXISTS"));
    }

    const otp = generateOtp();
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = repo.create({
      name,
      email,
      password: hashedPassword,
      isActive: false,
      otpHash: hashOtp(otp),
      otpExpiresAt: createOtpExpiry(),
    });

    const saved = await repo.save(user);

    const sendResult = await sendOtpToUser(saved, otp);
    if (sendResult.isErr()) {
      await repo.remove(saved);
      return err(sendResult.error);
    }

    return ok(toPublicUser(saved));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to sign up: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function verifyOtp(
  input: VerifyOtpInput,
): Promise<Result<PublicUser, AppError>> {
  const { email, otp } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { email } });

    if (!user) {
      return err(appError("Invalid email or OTP", 400, "INVALID_OTP"));
    }

    if (user.isActive) {
      return err(appError("Account is already active", 400, "ALREADY_ACTIVE"));
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return err(
        appError("OTP already used or not pending", 400, "OTP_ALREADY_USED"),
      );
    }

    if (user.otpExpiresAt < new Date()) {
      return err(appError("OTP has expired", 400, "OTP_EXPIRED"));
    }

    if (!isOtpMatch(otp, user.otpHash)) {
      return err(appError("Invalid email or OTP", 400, "INVALID_OTP"));
    }

    user.isActive = true;
    user.otpHash = null;
    user.otpExpiresAt = null;

    const saved = await repo.save(user);
    return ok(toPublicUser(saved));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to verify OTP: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function resendOtp(
  input: ResendOtpInput,
): Promise<Result<void, AppError>> {
  const { email } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { email } });

    if (!user) {
      return err(
        appError("No pending verification for this email", 400, "INVALID_OTP"),
      );
    }

    if (user.isActive) {
      return err(appError("Account is already active", 400, "ALREADY_ACTIVE"));
    }

    const otp = generateOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = createOtpExpiry();

    const saved = await repo.save(user);

    const sendResult = await sendOtpToUser(saved, otp);
    if (sendResult.isErr()) {
      return err(sendResult.error);
    }

    return ok(undefined);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to resend OTP: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function loginUser(
  input: LoginInput,
): Promise<Result<PublicUser, AppError>> {
  const { email, password } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { email } });
    if (!user || !user.isActive) {
      return err(
        appError("Invalid email or password", 401, "INVALID_CREDENTIALS"),
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return err(
        appError("Invalid email or password", 401, "INVALID_CREDENTIALS"),
      );
    }

    const otp = generateOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = createOtpExpiry();
    const saved = await repo.save(user);

    const sendResult = await sendOtpToUser(saved, otp);
    if (sendResult.isErr()) {
      saved.otpHash = null;
      saved.otpExpiresAt = null;
      await repo.save(saved);
      return err(sendResult.error);
    }

    return ok(toPublicUser(saved));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(appError(`Failed to login: ${message}`, 500, "INTERNAL_ERROR"));
  }
}

export async function verifyLoginOtp(
  input: VerifyOtpInput,
): Promise<Result<LoginAuthResult, AppError>> {
  const { email, otp } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { email } });

    if (!user) {
      return err(appError("Invalid email or OTP", 400, "INVALID_OTP"));
    }

    if (!user.isActive) {
      return err(
        appError(
          "Complete account verification before logging in",
          400,
          "PENDING_VERIFICATION",
        ),
      );
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return err(
        appError("OTP already used or not pending", 400, "OTP_ALREADY_USED"),
      );
    }

    if (user.otpExpiresAt < new Date()) {
      return err(appError("OTP has expired", 400, "OTP_EXPIRED"));
    }

    if (!isOtpMatch(otp, user.otpHash)) {
      return err(appError("Invalid email or OTP", 400, "INVALID_OTP"));
    }

    user.otpHash = null;
    user.otpExpiresAt = null;

    const saved = await repo.save(user);
    const tokens = generateAuthTokens(saved.id, saved.email);

    return ok({ user: toPublicUser(saved), tokens });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to verify login OTP: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function resendLoginOtp(
  input: ResendOtpInput,
): Promise<Result<void, AppError>> {
  const { email } = input;

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { email } });

    if (!user) {
      return err(
        appError(
          "No pending login verification for this email",
          400,
          "INVALID_OTP",
        ),
      );
    }

    if (!user.isActive) {
      return err(
        appError(
          "Complete account verification before logging in",
          400,
          "PENDING_VERIFICATION",
        ),
      );
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return err(
        appError(
          "No pending login verification. Please log in with your password.",
          400,
          "OTP_ALREADY_USED",
        ),
      );
    }

    const otp = generateOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = createOtpExpiry();

    const saved = await repo.save(user);

    const sendResult = await sendOtpToUser(saved, otp);
    if (sendResult.isErr()) {
      return err(sendResult.error);
    }

    return ok(undefined);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to resend login OTP: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function refreshUserSession(
  refreshToken: string,
): Promise<Result<{ user: PublicUser; tokens: ReturnType<typeof generateAuthTokens> }, AppError>> {
  try {
    const payload = jwt.verify(
      refreshToken,
      config.jwt.refreshSecret,
    ) as TokenPayload;

    const repoResult = getUserRepo();
    if (repoResult.isErr()) {
      return err(repoResult.error);
    }

    const user = await repoResult.value.findOne({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      return err(
        appError("Invalid or expired token", 401, "UNAUTHORIZED"),
      );
    }

    const tokens = generateAuthTokens(user.id, user.email);
    return ok({ user: toPublicUser(user), tokens });
  } catch {
    return err(appError("Invalid or expired token", 401, "UNAUTHORIZED"));
  }
}

export async function getCurrentUser(
  authUser: AuthUser,
): Promise<Result<PublicUser, AppError>> {
  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const user = await repo.findOne({ where: { id: authUser.id } });
    if (!user) {
      return err(appError("User not found", 404, "INTERNAL_ERROR"));
    }
    return ok(toPublicUser(user));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to get current user: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}
