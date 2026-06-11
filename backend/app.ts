import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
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

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      const configured = process.env.FRONTEND_URL ?? "http://localhost:5173";
      if (
        origin === configured ||
        /^http:\/\/localhost:\d+$/.test(origin)
      ) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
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
