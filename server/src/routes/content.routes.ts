import { Router } from "express";
import { eq, asc } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";
import { slugify } from "../lib/slug.js";
import { logAudit } from "../lib/audit.js";

const router = Router();

// ============================================================
// CATEGORIES
// ============================================================
router.get("/categories", async (_req, res) => {
  const rows = await db.select().from(schema.categories).orderBy(asc(schema.categories.order));
  res.json(rows);
});

router.post("/categories", requireContentWrite, async (req, res) => {
  const { name, description, icon, image, seoTitle, seoDescription, order, status } = req.body || {};
  if (!name) return res.status(400).json({ error: "Name is required." });
  const [row] = await db
    .insert(schema.categories)
    .values({ name, slug: slugify(name), description, icon, image, seoTitle, seoDescription, order: order ?? 0, status: status ?? "published" })
    .returning();
  await logAudit(req.session.adminId, "create", "category", row.id);
  res.status(201).json(row);
});

router.patch("/categories/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const [row] = await db.update(schema.categories).set(updates).where(eq(schema.categories.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Category not found." });
  await logAudit(req.session.adminId, "update", "category", id);
  res.json(row);
});

router.delete("/categories/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.categories).where(eq(schema.categories.id, id));
  await logAudit(req.session.adminId, "delete", "category", id);
  res.json({ success: true });
});

// ============================================================
// PROGRAMS
// ============================================================
router.get("/programs", async (req, res) => {
  const { categoryId } = req.query;
  const rows = await db.select().from(schema.programs).orderBy(asc(schema.programs.order));
  res.json(categoryId ? rows.filter((r) => r.categoryId === Number(categoryId)) : rows);
});

router.post("/programs", requireContentWrite, async (req, res) => {
  const { categoryId, name, description, order, status } = req.body || {};
  if (!name || !categoryId) return res.status(400).json({ error: "Name and categoryId are required." });
  const [row] = await db
    .insert(schema.programs)
    .values({ categoryId, name, slug: slugify(name), description, order: order ?? 0, status: status ?? "published" })
    .returning();
  await logAudit(req.session.adminId, "create", "program", row.id);
  res.status(201).json(row);
});

router.patch("/programs/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const [row] = await db.update(schema.programs).set(updates).where(eq(schema.programs.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Program not found." });
  await logAudit(req.session.adminId, "update", "program", id);
  res.json(row);
});

router.delete("/programs/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.programs).where(eq(schema.programs.id, id));
  await logAudit(req.session.adminId, "delete", "program", id);
  res.json({ success: true });
});

// ============================================================
// SUBJECTS
// ============================================================
router.get("/subjects", async (req, res) => {
  const { publishedOnly, programId, categoryId, featured } = req.query;
  let rows = await db.select().from(schema.subjects).orderBy(asc(schema.subjects.order));
  if (publishedOnly === "true") rows = rows.filter((r) => r.published);
  if (programId) rows = rows.filter((r) => r.programId === Number(programId));
  if (categoryId) rows = rows.filter((r) => r.categoryId === Number(categoryId));
  if (featured === "true") rows = rows.filter((r) => r.featured);
  res.json(rows);
});

router.get("/subjects/:slug", async (req, res) => {
  const [row] = await db.select().from(schema.subjects).where(eq(schema.subjects.slug, req.params.slug)).limit(1);
  if (!row) return res.status(404).json({ error: "Subject not found." });
  const unitsRows = await db.select().from(schema.units).where(eq(schema.units.subjectId, row.id)).orderBy(asc(schema.units.order));
  const unitIds = unitsRows.map((u) => u.id);
  const allTopics = unitIds.length ? await db.select().from(schema.topics).orderBy(asc(schema.topics.order)) : [];
  const topicsByUnit: Record<number, any[]> = {};
  for (const t of allTopics) {
    if (!unitIds.includes(t.unitId)) continue;
    (topicsByUnit[t.unitId] ??= []).push(t);
  }
  res.json({ ...row, units: unitsRows.map((u) => ({ ...u, topics: topicsByUnit[u.id] || [] })) });
});

router.post("/subjects", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.programId || !body.categoryId) {
    return res.status(400).json({ error: "name, programId and categoryId are required." });
  }
  const [row] = await db
    .insert(schema.subjects)
    .values({ ...body, slug: slugify(body.name) })
    .returning();
  await logAudit(req.session.adminId, "create", "subject", row.id);
  res.status(201).json(row);
});

router.patch("/subjects/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body, updatedAt: new Date() };
  if (updates.name) updates.slug = slugify(updates.name);
  const [row] = await db.update(schema.subjects).set(updates).where(eq(schema.subjects.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Subject not found." });
  await logAudit(req.session.adminId, "update", "subject", id);
  res.json(row);
});

router.delete("/subjects/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.subjects).where(eq(schema.subjects.id, id));
  await logAudit(req.session.adminId, "delete", "subject", id);
  res.json({ success: true });
});

// ============================================================
// UNITS
// ============================================================
router.get("/units", async (req, res) => {
  const { subjectId } = req.query;
  let rows = await db.select().from(schema.units).orderBy(asc(schema.units.order));
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  res.json(rows);
});

router.post("/units", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.subjectId) return res.status(400).json({ error: "name and subjectId are required." });
  const [row] = await db.insert(schema.units).values(body).returning();
  await logAudit(req.session.adminId, "create", "unit", row.id);
  res.status(201).json(row);
});

router.patch("/units/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.units).set(req.body).where(eq(schema.units.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Unit not found." });
  await logAudit(req.session.adminId, "update", "unit", id);
  res.json(row);
});

router.delete("/units/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.units).where(eq(schema.units.id, id));
  await logAudit(req.session.adminId, "delete", "unit", id);
  res.json({ success: true });
});

// ============================================================
// TOPICS
// ============================================================
router.get("/topics", async (req, res) => {
  const { unitId } = req.query;
  let rows = await db.select().from(schema.topics).orderBy(asc(schema.topics.order));
  if (unitId) rows = rows.filter((r) => r.unitId === Number(unitId));
  res.json(rows);
});

router.post("/topics", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.unitId) return res.status(400).json({ error: "name and unitId are required." });
  const [row] = await db.insert(schema.topics).values({ ...body, slug: slugify(body.name) }).returning();
  await logAudit(req.session.adminId, "create", "topic", row.id);
  res.status(201).json(row);
});

router.patch("/topics/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const [row] = await db.update(schema.topics).set(updates).where(eq(schema.topics.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Topic not found." });
  await logAudit(req.session.adminId, "update", "topic", id);
  res.json(row);
});

router.post("/topics/:id/duplicate", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [original] = await db.select().from(schema.topics).where(eq(schema.topics.id, id)).limit(1);
  if (!original) return res.status(404).json({ error: "Topic not found." });
  const { id: _drop, createdAt, ...rest } = original as any;
  const [copy] = await db
    .insert(schema.topics)
    .values({ ...rest, name: `${original.name} (Copy)`, slug: slugify(`${original.name}-copy-${Date.now()}`), published: false })
    .returning();
  const subtopics = await db.select().from(schema.subtopics).where(eq(schema.subtopics.topicId, id));
  for (const s of subtopics) {
    const { id: _sid, createdAt: _sc, ...sRest } = s as any;
    await db.insert(schema.subtopics).values({ ...sRest, topicId: copy.id, slug: slugify(`${s.name}-copy-${Date.now()}`) });
  }
  await logAudit(req.session.adminId, "duplicate", "topic", copy.id);
  res.status(201).json(copy);
});

router.delete("/topics/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.topics).where(eq(schema.topics.id, id));
  await logAudit(req.session.adminId, "delete", "topic", id);
  res.json({ success: true });
});

// ============================================================
// SUBTOPICS
// ============================================================
router.get("/subtopics", async (req, res) => {
  const { topicId } = req.query;
  let rows = await db.select().from(schema.subtopics).orderBy(asc(schema.subtopics.order));
  if (topicId) rows = rows.filter((r) => r.topicId === Number(topicId));
  res.json(rows);
});

router.post("/subtopics", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.topicId) return res.status(400).json({ error: "name and topicId are required." });
  const [row] = await db.insert(schema.subtopics).values({ ...body, slug: slugify(body.name) }).returning();
  await logAudit(req.session.adminId, "create", "subtopic", row.id);
  res.status(201).json(row);
});

router.patch("/subtopics/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const [row] = await db.update(schema.subtopics).set(updates).where(eq(schema.subtopics.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Subtopic not found." });
  await logAudit(req.session.adminId, "update", "subtopic", id);
  res.json(row);
});

router.delete("/subtopics/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.subtopics).where(eq(schema.subtopics.id, id));
  await logAudit(req.session.adminId, "delete", "subtopic", id);
  res.json({ success: true });
});

export default router;
