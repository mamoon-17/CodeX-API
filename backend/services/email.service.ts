import nodemailer from "nodemailer";
import { Result, ok, err } from "neverthrow";
import { config } from "../config/config";

export async function sendOtpEmail(
  email: string,
  otp: string,
): Promise<Result<void, string>> {
  if (!config.smtp.host) {
    console.log(`[DEV] OTP for ${email}: ${otp}`);
    return ok(undefined);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });

    await transporter.sendMail({
      from: config.smtp.from,
      to: email,
      subject: "Verify your CodeX account",
      text: `Your verification code is: ${otp}. It expires in ${config.otpExpiryMinutes} minutes.`,
      html: `<p>Your verification code is: <strong>${otp}</strong></p><p>It expires in ${config.otpExpiryMinutes} minutes.</p>`,
    });

    return ok(undefined);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(`Failed to send verification email: ${message}`);
  }
}
