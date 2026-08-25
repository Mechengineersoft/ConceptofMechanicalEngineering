import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

router.post(
  "/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10, keyPrefix: "login" }),
  async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const [admin] = await db
      .select()
      .from(schema.admins)
      .where(eq(schema.admins.email, String(email).toLowerCase()))
      .limit(1);

    if (!admin) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    req.session.adminId = admin.id;
    req.session.adminRole = admin.role;
    req.session.adminName = admin.name;

    res.json({ id: admin.id, name: admin.name, email: admin.email, role: admin.role });
  }
);

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
});

router.get("/me", requireAdmin, async (req, res) => {
  const [admin] = await db
    .select({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email, role: schema.admins.role })
    .from(schema.admins)
    .where(eq(schema.admins.id, req.session.adminId!))
    .limit(1);
  if (!admin) return res.status(401).json({ error: "Not authenticated." });
  res.json(admin);
});

router.post("/change-password", requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: "New password must be at least 8 characters." });
  }
  const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.id, req.session.adminId!)).limit(1);
  if (!admin) return res.status(401).json({ error: "Not authenticated." });

  const valid = await verifyPassword(currentPassword, admin.passwordHash);
  if (!valid) return res.status(400).json({ error: "Current password is incorrect." });

  const newHash = await hashPassword(newPassword);
  await db.update(schema.admins).set({ passwordHash: newHash }).where(eq(schema.admins.id, admin.id));
  res.json({ success: true });
});

export default router;
