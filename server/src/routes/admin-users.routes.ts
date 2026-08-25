import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin, requireRole } from "../middleware/requireAdmin.js";
import { hashPassword } from "../auth/password.js";
import { logAudit } from "../lib/audit.js";

const router = Router();

router.get("/admin-users", requireRole("super_admin"), async (_req, res) => {
  const rows = await db
    .select({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email, role: schema.admins.role, createdAt: schema.admins.createdAt })
    .from(schema.admins);
  res.json(rows);
});

router.post("/admin-users", requireRole("super_admin"), async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: "name, email and password are required." });
  if (String(password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });

  const existing = await db.select().from(schema.admins).where(eq(schema.admins.email, String(email).toLowerCase())).limit(1);
  if (existing.length) return res.status(400).json({ error: "An admin with that email already exists." });

  const passwordHash = await hashPassword(password);
  const [row] = await db
    .insert(schema.admins)
    .values({ name, email: String(email).toLowerCase(), passwordHash, role: role || "editor" })
    .returning({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email, role: schema.admins.role });

  await logAudit(req.session.adminId, "create", "admin_user", row.id);
  res.status(201).json(row);
});

router.patch("/admin-users/:id", requireRole("super_admin"), async (req, res) => {
  const id = Number(req.params.id);
  const { name, role, password } = req.body || {};
  const updates: Record<string, unknown> = {};
  if (name) updates.name = name;
  if (role) updates.role = role;
  if (password) {
    if (String(password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
    updates.passwordHash = await hashPassword(password);
  }
  const [row] = await db
    .update(schema.admins)
    .set(updates)
    .where(eq(schema.admins.id, id))
    .returning({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email, role: schema.admins.role });
  if (!row) return res.status(404).json({ error: "Admin not found." });
  await logAudit(req.session.adminId, "update", "admin_user", id);
  res.json(row);
});

router.delete("/admin-users/:id", requireRole("super_admin"), async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.session.adminId) return res.status(400).json({ error: "You can't delete your own account." });
  await db.delete(schema.admins).where(eq(schema.admins.id, id));
  await logAudit(req.session.adminId, "delete", "admin_user", id);
  res.json({ success: true });
});

// Audit logs — super_admin only
router.get("/audit-logs", requireRole("super_admin"), async (_req, res) => {
  const rows = await db.select().from(schema.auditLogs);
  const admins = await db.select({ id: schema.admins.id, name: schema.admins.name }).from(schema.admins);
  const withNames = rows
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 500)
    .map((r) => ({ ...r, adminName: admins.find((a) => a.id === r.adminId)?.name || "System" }));
  res.json(withNames);
});

export default router;
