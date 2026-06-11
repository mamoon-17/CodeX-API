export type PublicUser = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
};

export type Plan = {
  id: string;
  name: string;
  description: string;
};

export type SubscriptionStatusValue =
  | "inactive"
  | "active"
  | "trialing"
  | "past_due"
  | "canceled";

export type SubscriptionStatus = {
  subscriptionStatus: SubscriptionStatusValue;
  planId: string | null;
  currentPeriodEnd: string | null;
};

export type ApiErrorResponse = {
  error: string;
  code?: string;
};
