import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/question-bank", async (req, res) => {
  const { subjectId, tag, publishedOnly } = req.query;
  let rows = await db.select().from(schema.questionBankItems);
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  if (tag) rows = rows.filter((r) => r.tag === tag);
  if (publishedOnly === "true") rows = rows.filter((r) => r.published);
  res.json(rows.sort((a, b) => a.order - b.order));
});

router.post("/question-bank", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.question || !body.subjectId) return res.status(400).json({ error: "question and subjectId are required." });
  const [row] = await db.insert(schema.questionBankItems).values(body).returning();
  res.status(201).json(row);
});

router.patch("/question-bank/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.questionBankItems).set(req.body).where(eq(schema.questionBankItems.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Not found." });
  res.json(row);
});

router.delete("/question-bank/:id", requireContentDelete, async (req, res) => {
  await db.delete(schema.questionBankItems).where(eq(schema.questionBankItems.id, Number(req.params.id)));
  res.json({ success: true });
});

export default router;
