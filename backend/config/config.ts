import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export const config = {
  dbHost: requireEnv("DB_HOST"),
  dbPort: parseInt(process.env.DB_PORT ?? "5432", 10),
  dbName: requireEnv("DB_NAME"),
  dbPass: requireEnv("DB_PASS"),
  dbUser: process.env.DB_USER ?? "postgres",
  port: parseInt(process.env.PORT ?? "3000", 10),
  otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES ?? "10", 10),
  smtp: {
    host: process.env.SMTP_HOST ?? "",
    port: parseInt(process.env.SMTP_PORT ?? "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
    from: process.env.SMTP_FROM ?? "noreply@codex.app",
  },
  jwt: {
    accessSecret: requireEnv("JWT_ACCESS_SECRET"),
    refreshSecret: requireEnv("JWT_REFRESH_SECRET"),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",
  },
  stripe: {
    secretKey: requireEnv("STRIPE_SECRET_KEY"),
    webhookSecret: requireEnv("STRIPE_WEBHOOK_SECRET"),
    successUrl: requireEnv("STRIPE_SUCCESS_URL"),
    cancelUrl: requireEnv("STRIPE_CANCEL_URL"),
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY ?? "",
  },
};
