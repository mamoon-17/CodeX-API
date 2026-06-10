import express from "express";
import cookieParser from "cookie-parser";
import { config } from "./config/config";
import app from "./app";
import { connectDatabase } from "./datasource";

async function start() {
  await connectDatabase();

  app.listen(config.port, () => {
    console.log(`Server listening on Port: ${config.port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
