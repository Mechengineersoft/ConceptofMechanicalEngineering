import { Router } from "express";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { emailProvider, templates } from "../providers/email/index.js";
import { verifyCaptcha } from "../lib/captcha.js";

const router = Router();

router.post(
  "/subscribers",
  rateLimit({ windowMs: 60 * 1000, max: 5, keyPrefix: "subscribe" }),
  async (req, res) => {
    const { name, email, phone, interestedSubject, preferences, honeypot, captchaToken, captchaAnswer } = req.body || {};
    if (honeypot) return res.status(400).json({ error: "Invalid submission." }); // spam trap
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: "A valid email is required." });
    }
    if (process.env.CAPTCHA_ENABLED === "true") {
      if (!captchaToken || captchaAnswer === undefined || !verifyCaptcha(captchaToken, Number(captchaAnswer))) {
        return res.status(400).json({ error: "Captcha verification failed — please try again." });
      }
    }
    const existing = await db.select().from(schema.subscribers).where(eq(schema.subscribers.email, email)).limit(1);
    if (existing.length) {
      if (existing[0].status === "active") return res.status(200).json({ success: true, alreadySubscribed: true });
      const confirmToken = crypto.randomUUID();
      await db.update(schema.subscribers).set({ status: "pending", confirmToken }).where(eq(schema.subscribers.id, existing[0].id));
      await sendConfirmationEmail(email, name || existing[0].name || "", confirmToken);
      return res.status(200).json({ success: true, pendingConfirmation: true });
    }

    const confirmToken = crypto.randomUUID();
    const [row] = await db
      .insert(schema.subscribers)
      .values({ name, email, phone, interestedSubject, preferences: preferences || ["new_study_material"], status: "pending", confirmToken })
      .returning();
    await sendConfirmationEmail(email, name, confirmToken);
    res.status(201).json({ success: true, id: row.id, pendingConfirmation: true });
  }
);

async function sendConfirmationEmail(email: string, name: string, token: string) {
  const confirmUrl = `${process.env.PUBLIC_SITE_URL || "http://localhost:5173"}/subscribe/confirm?token=${token}`;
  await emailProvider.send({
    to: email,
    subject: "Please confirm your subscription",
    html: `<p>Hi ${name || "there"},</p><p>Please confirm your subscription to get updates on new study material, lectures and announcements.</p><p><a href="${confirmUrl}">Confirm subscription</a></p>`,
  });
}

router.get("/subscribers/confirm/:token", async (req, res) => {
  const [row] = await db.select().from(schema.subscribers).where(eq(schema.subscribers.confirmToken, req.params.token)).limit(1);
  if (!row) return res.status(404).json({ error: "Invalid or expired confirmation link." });
  await db.update(schema.subscribers).set({ status: "active", confirmedAt: new Date(), confirmToken: null }).where(eq(schema.subscribers.id, row.id));
  const tpl = templates.welcomeSubscriber(row.name || "");
  await emailProvider.send({ to: row.email, subject: tpl.subject, html: tpl.html });
  res.json({ success: true });
});

router.get("/subscribers", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.subscribers);
  res.json(rows);
});

router.patch("/subscribers/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.subscribers).set(req.body).where(eq(schema.subscribers.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Subscriber not found." });
  res.json(row);
});

router.delete("/subscribers/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.subscribers).where(eq(schema.subscribers.id, id));
  res.json({ success: true });
});

router.post("/subscribers/unsubscribe", async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email required." });
  await db
    .update(schema.subscribers)
    .set({ status: "unsubscribed", unsubscribedAt: new Date() })
    .where(eq(schema.subscribers.email, email));
  res.json({ success: true });
});

router.post("/subscribers/preferences", async (req, res) => {
  const { email, preferences } = req.body || {};
  if (!email || !Array.isArray(preferences)) return res.status(400).json({ error: "email and preferences[] required." });
  const [row] = await db.update(schema.subscribers).set({ preferences }).where(eq(schema.subscribers.email, email)).returning();
  if (!row) return res.status(404).json({ error: "Subscriber not found." });
  res.json({ success: true });
});

export default router;
