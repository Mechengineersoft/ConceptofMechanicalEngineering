import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/testimonials", async (req, res) => {
  const { publishedOnly } = req.query;
  let rows = await db.select().from(schema.testimonials);
  if (publishedOnly === "true") rows = rows.filter((r) => r.published && r.consentGiven);
  res.json(rows.sort((a, b) => a.order - b.order));
});

router.post("/testimonials", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.studentName || !body.testimonialText) return res.status(400).json({ error: "studentName and testimonialText are required." });
  if (!body.consentGiven) return res.status(400).json({ error: "Consent must be confirmed before saving a testimonial." });
  const [row] = await db.insert(schema.testimonials).values(body).returning();
  res.status(201).json(row);
});

router.patch("/testimonials/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.testimonials).set(req.body).where(eq(schema.testimonials.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Testimonial not found." });
  res.json(row);
});

router.delete("/testimonials/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.testimonials).where(eq(schema.testimonials.id, id));
  res.json({ success: true });
});

export default router;
