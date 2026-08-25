import type { Request, Response, NextFunction } from "express";

declare module "express-session" {
  interface SessionData {
    adminId?: number;
    adminRole?: string;
    adminName?: string;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session || !req.session.adminId) {
    return res.status(401).json({ error: "Not authenticated." });
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session?.adminId) {
      return res.status(401).json({ error: "Not authenticated." });
    }
    if (roles.length && !roles.includes(req.session.adminRole || "")) {
      return res.status(403).json({ error: "Not authorized for this action." });
    }
    next();
  };
}

// Convenience role bundles for content operations, so route files don't need
// to repeat the same role lists everywhere. Support role is intentionally
// excluded from write/delete — per the spec, Support handles
// enquiries/subscribers, not content editing.
export const requireContentWrite = requireRole("super_admin", "content_admin", "editor");
export const requireContentDelete = requireRole("super_admin", "content_admin");
