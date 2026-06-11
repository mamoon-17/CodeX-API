import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/errorHandler";
import { stripeWebhookHandler } from "./modules/subscription/subscription.controller";
import subscriptionRoutes from "./modules/subscription/subscription.routes";
import userRoutes from "./modules/user/user.routes";

const app = express();

app.post(
  "/api/webhooks/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler,
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.status(200).send("Health Check successful!");
});

app.use("/users", userRoutes);
app.use("/subscriptions", subscriptionRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

export default app;
