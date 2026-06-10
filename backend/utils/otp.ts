import crypto from "crypto";

const OTP_LENGTH = 6;

export function generateOtp(): string {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH;
  return crypto.randomInt(min, max).toString();
}

export function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export function isOtpMatch(otp: string, storedHash: string): boolean {
  const inputHash = hashOtp(otp);
  return crypto.timingSafeEqual(
    Buffer.from(inputHash),
    Buffer.from(storedHash),
  );
}
