import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin, requireRole } from "../middleware/requireAdmin.js";

const router = Router();

const DEFAULT_SETTINGS: Record<string, unknown> = {
  site_name: "Concept of Mechanical Engineering by S M",
  parent_brand: "Mech Engineer Soft",
  parent_brand_tagline: "An educational initiative by Mech Engineer Soft",
  youtube_channel_url: "https://www.youtube.com/channel/UCm0ma5051qbVeca114NZl6w",
  primary_color: "#7c5cff",
  accent_color: "#22d3ee",
  theme_default: "dark",
  hero_headline: "Learn Mechanical Engineering. Understand the Concepts.",
  hero_subtext:
    "Concept-focused learning for B.Tech Mechanical Engineering students, with structured notes, visual explanations and lecture-based learning.",
  contact_email: "--------",
  contact_phone: "",
  whatsapp_number: "",
  whatsapp_default_message: "Hello, I would like to know more about upcoming batches/courses.",
  chatbot_enabled: true,
  chatbot_name: "Concept Assistant",
  chatbot_greeting:
    "Hi! I'm your Concept Assistant. I can help you understand Mechanical Engineering concepts, find study material, explain topics, and guide you to relevant lectures.",
  show_statistics: false,
};

router.get("/settings", async (_req, res) => {
  const rows = await db.select().from(schema.siteSettings);
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) merged[r.key] = r.value;
  // Server-controlled flag, not stored/editable via the settings table itself.
  merged.captcha_enabled = process.env.CAPTCHA_ENABLED === "true";
  res.json(merged);
});

router.patch("/settings", requireRole("super_admin", "content_admin"), async (req, res) => {
  const updates: Record<string, unknown> = req.body || {};
  for (const [key, value] of Object.entries(updates)) {
    const existing = await db.select().from(schema.siteSettings).where(eq(schema.siteSettings.key, key)).limit(1);
    if (existing.length) {
      await db.update(schema.siteSettings).set({ value, updatedAt: new Date() }).where(eq(schema.siteSettings.key, key));
    } else {
      await db.insert(schema.siteSettings).values({ key, value });
    }
  }
  res.json({ success: true });
});

export default router;
