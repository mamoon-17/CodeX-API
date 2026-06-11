import { Request, Response, NextFunction } from "express";
import { toHttpError } from "../../utils/appError";
import {
  confirmCheckoutSession,
  createCheckout,
  getSubscriptionStatus,
  handleStripeWebhook,
  listPlans,
} from "./subscription.service";
import { CheckoutInput, ConfirmCheckoutInput } from "./subscription.types";

export function listPlansHandler(
  _req: Request,
  res: Response,
): void {
  res.status(200).json({ plans: listPlans() });
}

export async function createCheckoutHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await createCheckout(req.user!, req.body as CheckoutInput);

  result.match(
    ({ checkoutUrl }) =>
      res.status(200).json({
        message: "Checkout session created.",
        checkoutUrl,
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function confirmCheckoutHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await confirmCheckoutSession(
    req.body as ConfirmCheckoutInput,
    req.user,
  );

  result.match(
    (status) =>
      res.status(200).json({
        message: "Subscription confirmed.",
        ...status,
      }),
    (error) => next(toHttpError(error)),
  );
}

export async function getSubscriptionStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = await getSubscriptionStatus(req.user!);

  result.match(
    (status) => res.status(200).json(status),
    (error) => next(toHttpError(error)),
  );
}

export async function stripeWebhookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const signature = req.headers["stripe-signature"];
  const rawBody = req.body as Buffer;

  const result = await handleStripeWebhook(
    rawBody,
    typeof signature === "string" ? signature : undefined,
  );

  result.match(
    () => res.status(200).json({ received: true }),
    (error) => next(toHttpError(error)),
  );
}
