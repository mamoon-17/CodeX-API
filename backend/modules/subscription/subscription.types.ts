import { z } from "zod";
import { AuthUser } from "../../types/auth.types";
import { checkoutSchema, confirmSchema } from "./subscription.schema";

export type { AuthUser };

export type SubscriptionStatus =
  | "inactive"
  | "active"
  | "trialing"
  | "past_due"
  | "canceled";

export type PublicPlan = {
  id: string;
  name: string;
  description: string;
};

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export type ConfirmCheckoutInput = z.infer<typeof confirmSchema>;

export type CheckoutResult = {
  checkoutUrl: string;
};

export type SubscriptionStatusResult = {
  subscriptionStatus: SubscriptionStatus;
  planId: string | null;
  currentPeriodEnd: string | null;
};
