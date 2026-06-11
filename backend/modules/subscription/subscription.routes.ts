import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validate";
import {
  createCheckoutHandler,
  getSubscriptionStatusHandler,
  listPlansHandler,
} from "./subscription.controller";
import { checkoutSchema } from "./subscription.schema";

const router = Router();

// All routes below require a valid access token cookie
router.use(authenticate);

// Public: plan catalog for pre-login browsing
router.get("/plans", listPlansHandler);

router.post("/checkout", validateBody(checkoutSchema), createCheckoutHandler);
router.get("/status", getSubscriptionStatusHandler);

export default router;
