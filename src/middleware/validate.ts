import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

type Target = "body" | "params" | "query";

export function validate(schema: ZodType, target: Target = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      next(result.error);
      return;
    }

    req[target] = result.data;
    next();
  };
}
