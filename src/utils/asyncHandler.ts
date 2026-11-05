import { RequestHandler } from "express";

export function asyncHandler<P, ResBody, ReqBody, ReqQuery>(
  fn: RequestHandler<P, ResBody, ReqBody, ReqQuery>,
): RequestHandler<P, ResBody, ReqBody, ReqQuery> {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
