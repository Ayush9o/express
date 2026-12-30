import type { Request, Response, NextFunction } from 'express';

// Day 3: one line per request, printed when the response has actually gone out.
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} — ${Date.now() - start}ms`);
  });

  next();
}
