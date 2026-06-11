import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { optionalAuthenticate } from "../../middleware/optionalAuthenticate";
import { validateBody } from "../../middleware/validate";
import {
  confirmCheckoutHandler,
  createCheckoutHandler,
  getSubscriptionStatusHandler,
  listPlansHandler,
} from "./subscription.controller";
import { checkoutSchema, confirmSchema } from "./subscription.schema";

const router = Router();

router.get("/plans", listPlansHandler);
router.post(
  "/confirm",
  optionalAuthenticate,
  validateBody(confirmSchema),
  confirmCheckoutHandler,
);

router.use(authenticate);

router.post("/checkout", validateBody(checkoutSchema), createCheckoutHandler);
router.get("/status", getSubscriptionStatusHandler);

export default router;
