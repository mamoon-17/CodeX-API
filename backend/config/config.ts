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
  dbName: requireEnv("DB_NAME"),
  dbPass: requireEnv("DB_PASS"),
  dbUser: process.env.DB_USER ?? "postgres",
  port: parseInt(process.env.PORT ?? "3000", 10),
};
