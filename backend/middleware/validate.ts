import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { appError, toHttpError } from "../utils/appError";

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(", ");
      next(toHttpError(appError(message, 400, "VALIDATION_ERROR")));
      return;
    }

    req.body = result.data;
    next();
  };
}
