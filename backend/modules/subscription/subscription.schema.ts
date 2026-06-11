import { z } from "zod";
import { getPlanIds } from "./plans.config";

const planIds = getPlanIds();

export const checkoutSchema = z.object({
  planId: z.enum(planIds as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid plan selected" }),
  }),
});

export const confirmSchema = z.object({
  sessionId: z.string().min(1, "Checkout session ID is required"),
});
