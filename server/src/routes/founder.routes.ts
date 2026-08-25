import { Router } from "express";
import { db, schema } from "../db/index.js";
import { requireAdmin, requireRole } from "../middleware/requireAdmin.js";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureRow() {
  const rows = await db.select().from(schema.founderProfile).limit(1);
  if (rows.length) return rows[0];
  const [row] = await db.insert(schema.founderProfile).values({}).returning();
  return row;
}

router.get("/founder", async (_req, res) => {
  const row = await ensureRow();
  res.json(row);
});

router.patch("/founder", requireRole("super_admin", "content_admin"), async (req, res) => {
  const row = await ensureRow();
  const [updated] = await db
    .update(schema.founderProfile)
    .set({ ...req.body, updatedAt: new Date() })
    .where(eq(schema.founderProfile.id, row.id))
    .returning();
  res.json(updated);
});

export default router;
