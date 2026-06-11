import { z } from "zod";
import { getPlanIds } from "./plans.config";

const planIds = getPlanIds();

export const checkoutSchema = z.object({
  planId: z.enum(planIds as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid plan selected" }),
  }),
});
