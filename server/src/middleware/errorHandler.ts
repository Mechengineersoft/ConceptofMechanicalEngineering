import type { Request, Response, NextFunction } from "express";

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Not found." });
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error("[server error]", err);
  const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
  res.status(status).json({
    error: status === 500 ? "Something went wrong. Please try again." : (err.message || "Request failed."),
  });
}
