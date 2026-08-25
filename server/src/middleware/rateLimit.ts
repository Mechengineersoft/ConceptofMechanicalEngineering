import type { Request, Response, NextFunction } from "express";

// Minimal in-memory sliding-window rate limiter — good enough for a single
// instance / demo deployment. Swap for a Redis-backed limiter under real load.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(options: { windowMs: number; max: number; keyPrefix: string }) {
  const { windowMs, max, keyPrefix } = options;
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${keyPrefix}:${req.ip}`;
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= max) {
      return res.status(429).json({ error: "Too many requests. Please try again shortly." });
    }
    bucket.count += 1;
    next();
  };
}
