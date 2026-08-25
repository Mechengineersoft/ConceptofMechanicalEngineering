import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/formula-sheet", async (req, res) => {
  const { subjectId, publishedOnly } = req.query;
  let rows = await db.select().from(schema.formulaSheetEntries);
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  if (publishedOnly === "true") rows = rows.filter((r) => r.published);
  res.json(rows.sort((a, b) => a.order - b.order));
});

router.post("/formula-sheet", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.formula || !body.subjectId) return res.status(400).json({ error: "title, formula and subjectId are required." });
  const [row] = await db.insert(schema.formulaSheetEntries).values(body).returning();
  res.status(201).json(row);
});

router.patch("/formula-sheet/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.formulaSheetEntries).set(req.body).where(eq(schema.formulaSheetEntries.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Not found." });
  res.json(row);
});

router.delete("/formula-sheet/:id", requireContentDelete, async (req, res) => {
  await db.delete(schema.formulaSheetEntries).where(eq(schema.formulaSheetEntries.id, Number(req.params.id)));
  res.json({ success: true });
});

export default router;
