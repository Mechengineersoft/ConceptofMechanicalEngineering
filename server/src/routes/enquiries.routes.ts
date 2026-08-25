import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { emailProvider, templates } from "../providers/email/index.js";
import { verifyCaptcha } from "../lib/captcha.js";

const router = Router();

router.post(
  "/enquiries",
  rateLimit({ windowMs: 60 * 1000, max: 5, keyPrefix: "enquiry" }),
  async (req, res) => {
    const { name, email, phone, whatsapp, personType, subjectOfInterest, message, preferredContact, honeypot, captchaToken, captchaAnswer } = req.body || {};
    if (honeypot) return res.status(400).json({ error: "Invalid submission." });
    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email and message are required." });
    }
    if (process.env.CAPTCHA_ENABLED === "true") {
      if (!captchaToken || captchaAnswer === undefined || !verifyCaptcha(captchaToken, Number(captchaAnswer))) {
        return res.status(400).json({ error: "Captcha verification failed — please try again." });
      }
    }
    const [row] = await db
      .insert(schema.enquiries)
      .values({ name, email, phone, whatsapp, personType, subjectOfInterest, message, preferredContact })
      .returning();

    const confirmTpl = templates.enquiryConfirmation(name);
    await emailProvider.send({ to: email, subject: confirmTpl.subject, html: confirmTpl.html });

    const adminEmail = (await db.select().from(schema.admins).limit(1))[0]?.email;
    if (adminEmail) {
      const noticeTpl = templates.adminEnquiryNotice(name, message);
      await emailProvider.send({ to: adminEmail, subject: noticeTpl.subject, html: noticeTpl.html });
    }

    res.status(201).json({ success: true, id: row.id });
  }
);

router.get("/enquiries", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.enquiries);
  res.json(rows.reverse());
});

router.patch("/enquiries/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.enquiries).set(req.body).where(eq(schema.enquiries.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Enquiry not found." });
  res.json(row);
});

router.delete("/enquiries/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.enquiries).where(eq(schema.enquiries.id, id));
  res.json({ success: true });
});

export default router;
