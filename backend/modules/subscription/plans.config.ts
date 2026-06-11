function priceIdFromEnv(...envKeys: string[]): string {
  for (const key of envKeys) {
    const value = process.env[key];
    if (value) {
      return value;
    }
  }
  return "";
}

export const SUBSCRIPTION_PLANS = [
  {
    id: "basic",
    name: "Basic",
    description: "Essential features for getting started",
    priceId: priceIdFromEnv("STRIPE_BASIC_PLAN_ID"),
  },
  {
    id: "pro",
    name: "Pro",
    description: "Advanced features for power users",
    priceId: priceIdFromEnv("STRIPE_PRO_PLAN_ID"),
  },
] as const;

export type PlanId = (typeof SUBSCRIPTION_PLANS)[number]["id"];

export function getPlanById(planId: string) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId);
}

export function getPlanIds(): PlanId[] {
  return SUBSCRIPTION_PLANS.map((plan) => plan.id);
}
