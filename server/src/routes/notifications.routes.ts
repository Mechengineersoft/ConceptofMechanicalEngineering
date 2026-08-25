import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { emailProvider } from "../providers/email/index.js";
import { logAudit } from "../lib/audit.js";

const router = Router();

router.get("/notifications", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.notifications);
  res.json(rows.sort((a, b) => b.id - a.id));
});

router.post("/notifications", requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (!body.subject || !body.message) return res.status(400).json({ error: "subject and message are required." });
  const [row] = await db
    .insert(schema.notifications)
    .values({ ...body, status: body.scheduledAt ? "scheduled" : "draft" })
    .returning();
  res.status(201).json(row);
});

router.patch("/notifications/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.notifications).set(req.body).where(eq(schema.notifications.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Notification not found." });
  res.json(row);
});

router.delete("/notifications/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.notifications).where(eq(schema.notifications.id, id));
  res.json({ success: true });
});

// Returns how many active subscribers match a given preference filter,
// without sending anything — used by the composer UI to show "estimated recipients".
router.get("/notifications/:id/estimate", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [notif] = await db.select().from(schema.notifications).where(eq(schema.notifications.id, id)).limit(1);
  if (!notif) return res.status(404).json({ error: "Notification not found." });
  const subscribers = await db.select().from(schema.subscribers).where(eq(schema.subscribers.status, "active"));
  const filter = (notif.recipientFilter as string[]) || [];
  const matching = filter.length
    ? subscribers.filter((s) => (s.preferences as string[] | null)?.some((p) => filter.includes(p)))
    : subscribers;
  res.json({ estimatedRecipients: matching.length });
});

// Explicit admin confirmation required to actually send — never auto-sent.
router.post("/notifications/:id/send", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [notif] = await db.select().from(schema.notifications).where(eq(schema.notifications.id, id)).limit(1);
  if (!notif) return res.status(404).json({ error: "Notification not found." });
  if (notif.status === "sent") return res.status(400).json({ error: "This notification was already sent." });

  const subscribers = await db.select().from(schema.subscribers).where(eq(schema.subscribers.status, "active"));
  const filter = (notif.recipientFilter as string[]) || [];
  const recipients = filter.length
    ? subscribers.filter((s) => (s.preferences as string[] | null)?.some((p) => filter.includes(p)))
    : subscribers;

  let sent = 0;
  for (const r of recipients) {
    const html = `
      <h2>${notif.heading || notif.subject}</h2>
      <p>${notif.message}</p>
      ${notif.buttonUrl ? `<p><a href="${notif.buttonUrl}">${notif.buttonText || "View"}</a></p>` : ""}
      <p style="font-size:12px;color:#888;">
        <a href="${process.env.PUBLIC_SITE_URL || ""}/unsubscribe?email=${encodeURIComponent(r.email)}">Unsubscribe</a> ·
        <a href="${process.env.PUBLIC_SITE_URL || ""}/preferences?email=${encodeURIComponent(r.email)}">Manage Preferences</a>
      </p>`;
    const result = await emailProvider.send({ to: r.email, subject: notif.subject, html });
    if (result.success) sent += 1;
  }

  await db.update(schema.notifications).set({ status: "sent", sentAt: new Date() }).where(eq(schema.notifications.id, id));
  await logAudit(req.session.adminId, "send_notification", "notification", id);
  res.json({ success: true, sent, total: recipients.length });
});

export default router;
