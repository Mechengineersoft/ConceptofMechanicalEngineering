import { Router } from "express";
import { eq, asc } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin, requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";
import { slugify } from "../lib/slug.js";
import { logAudit } from "../lib/audit.js";

const router = Router();

// ============================================================
// PUBLIC: list + read
// ============================================================
router.get("/lessons", async (req, res) => {
  const { subjectId, unitId, topicId, subtopicId, status } = req.query;
  let rows = await db.select().from(schema.lessons);
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  if (unitId) rows = rows.filter((r) => r.unitId === Number(unitId));
  if (topicId) rows = rows.filter((r) => r.topicId === Number(topicId));
  if (subtopicId) rows = rows.filter((r) => r.subtopicId === Number(subtopicId));
  if (status) rows = rows.filter((r) => r.status === status);
  res.json(rows);
});

router.get("/lessons/:id/full", async (req, res) => {
  const id = Number(req.params.id);
  const [lesson] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, id)).limit(1);
  if (!lesson) return res.status(404).json({ error: "Lesson not found." });
  const blocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id)).orderBy(asc(schema.lessonBlocks.order));
  res.json({ ...lesson, blocks });
});

// Public: fetch by slug + subject slug chain (used by the reader route)
router.get("/lessons/by-slug/:slug", async (req, res) => {
  const [lesson] = await db.select().from(schema.lessons).where(eq(schema.lessons.slug, req.params.slug)).limit(1);
  if (!lesson || lesson.status !== "published") {
    return res.status(404).json({ error: "Lesson not found or not published." });
  }
  const blocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lesson.id)).orderBy(asc(schema.lessonBlocks.order));
  const [subject] = await db.select().from(schema.subjects).where(eq(schema.subjects.id, lesson.subjectId)).limit(1);
  res.json({ ...lesson, blocks, subject });
});

// ============================================================
// ADMIN: create / update / publish / delete
// ============================================================
router.post("/lessons", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.subjectId) return res.status(400).json({ error: "title and subjectId are required." });
  const [row] = await db
    .insert(schema.lessons)
    .values({ ...body, slug: slugify(body.title), status: "draft" })
    .returning();
  await logAudit(req.session.adminId, "create", "lesson", row.id);
  res.status(201).json(row);
});

router.patch("/lessons/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body, updatedAt: new Date() };
  if (updates.title) updates.slug = slugify(updates.title);

  // snapshot current state into lesson_versions before overwriting
  const [existing] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, id)).limit(1);
  if (existing) {
    const existingBlocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id));
    await db.insert(schema.lessonVersions).values({
      lessonId: id,
      snapshot: { lesson: existing, blocks: existingBlocks },
      editedBy: req.session.adminId ?? null,
    });
  }

  const [row] = await db.update(schema.lessons).set(updates).where(eq(schema.lessons.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Lesson not found." });
  await logAudit(req.session.adminId, "update", "lesson", id);
  res.json(row);
});

router.post("/lessons/:id/publish", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const { scheduledAt } = req.body || {};
  const updates: Record<string, unknown> = scheduledAt
    ? { status: "scheduled", scheduledAt: new Date(scheduledAt) }
    : { status: "published", publishedAt: new Date() };
  const [row] = await db.update(schema.lessons).set(updates).where(eq(schema.lessons.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Lesson not found." });
  await logAudit(req.session.adminId, "publish", "lesson", id);
  res.json(row);
});

router.post("/lessons/:id/unpublish", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.lessons).set({ status: "draft" }).where(eq(schema.lessons.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Lesson not found." });
  await logAudit(req.session.adminId, "unpublish", "lesson", id);
  res.json(row);
});

router.post("/lessons/:id/duplicate", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [original] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, id)).limit(1);
  if (!original) return res.status(404).json({ error: "Lesson not found." });
  const { id: _drop, createdAt, updatedAt, publishedAt, ...rest } = original as any;
  const [copy] = await db
    .insert(schema.lessons)
    .values({ ...rest, title: `${original.title} (Copy)`, slug: slugify(`${original.title}-copy-${Date.now()}`), status: "draft" })
    .returning();
  const blocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id));
  if (blocks.length) {
    await db.insert(schema.lessonBlocks).values(
      blocks.map((b) => ({ lessonId: copy.id, type: b.type, order: b.order, data: b.data }))
    );
  }
  await logAudit(req.session.adminId, "duplicate", "lesson", copy.id);
  res.status(201).json(copy);
});

router.delete("/lessons/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id));
  await db.delete(schema.lessons).where(eq(schema.lessons.id, id));
  await logAudit(req.session.adminId, "delete", "lesson", id);
  res.json({ success: true });
});

// ============================================================
// CONTENT BLOCKS
// ============================================================
router.post("/lessons/:id/blocks", requireContentWrite, async (req, res) => {
  const lessonId = Number(req.params.id);
  const { type, data, order } = req.body || {};
  if (!type) return res.status(400).json({ error: "Block type is required." });
  const [row] = await db.insert(schema.lessonBlocks).values({ lessonId, type, data: data || {}, order: order ?? 0 }).returning();
  res.status(201).json(row);
});

router.patch("/blocks/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.lessonBlocks).set({ ...req.body, updatedAt: new Date() }).where(eq(schema.lessonBlocks.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Block not found." });
  res.json(row);
});

router.post("/blocks/reorder", requireContentWrite, async (req, res) => {
  const { blockOrders } = req.body || {}; // [{ id, order }]
  if (!Array.isArray(blockOrders)) return res.status(400).json({ error: "blockOrders array required." });
  for (const b of blockOrders) {
    await db.update(schema.lessonBlocks).set({ order: b.order }).where(eq(schema.lessonBlocks.id, b.id));
  }
  res.json({ success: true });
});

router.post("/blocks/:id/duplicate", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [original] = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.id, id)).limit(1);
  if (!original) return res.status(404).json({ error: "Block not found." });
  const [copy] = await db
    .insert(schema.lessonBlocks)
    .values({ lessonId: original.lessonId, type: original.type, data: original.data, order: original.order + 1 })
    .returning();
  res.status(201).json(copy);
});

router.delete("/blocks/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.lessonBlocks).where(eq(schema.lessonBlocks.id, id));
  res.json({ success: true });
});

// ============================================================
// VERSION HISTORY
// ============================================================
router.get("/lessons/:id/versions", requireAdmin, async (req, res) => {
  const lessonId = Number(req.params.id);
  const rows = await db.select().from(schema.lessonVersions).where(eq(schema.lessonVersions.lessonId, lessonId));
  res.json(rows.sort((a, b) => new Date(b.editedAt).getTime() - new Date(a.editedAt).getTime()));
});

router.post("/lessons/:id/versions/:versionId/restore", requireContentWrite, async (req, res) => {
  const lessonId = Number(req.params.id);
  const versionId = Number(req.params.versionId);
  const [version] = await db.select().from(schema.lessonVersions).where(eq(schema.lessonVersions.id, versionId)).limit(1);
  if (!version || version.lessonId !== lessonId) return res.status(404).json({ error: "Version not found." });

  const snapshot = version.snapshot as { lesson: any; blocks: any[] };

  // snapshot current state before overwriting, so restoring is itself reversible
  const [current] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, lessonId)).limit(1);
  const currentBlocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lessonId));
  await db.insert(schema.lessonVersions).values({ lessonId, snapshot: { lesson: current, blocks: currentBlocks }, editedBy: req.session.adminId ?? null });

  const { id: _id, createdAt, updatedAt, ...lessonFields } = snapshot.lesson;
  await db.update(schema.lessons).set({ ...lessonFields, updatedAt: new Date() }).where(eq(schema.lessons.id, lessonId));

  await db.delete(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lessonId));
  if (snapshot.blocks.length) {
    await db.insert(schema.lessonBlocks).values(
      snapshot.blocks.map((b: any) => ({ lessonId, type: b.type, order: b.order, data: b.data }))
    );
  }

  await logAudit(req.session.adminId, "restore_version", "lesson", lessonId);
  res.json({ success: true });
});

// ============================================================
// BULK ACTIONS
// ============================================================
router.post("/lessons/bulk", requireContentDelete, async (req, res) => {
  const { ids, action } = req.body || {};
  if (!Array.isArray(ids) || !ids.length) return res.status(400).json({ error: "ids array required." });

  for (const id of ids) {
    const lessonId = Number(id);
    if (action === "publish") {
      await db.update(schema.lessons).set({ status: "published", publishedAt: new Date() }).where(eq(schema.lessons.id, lessonId));
    } else if (action === "unpublish") {
      await db.update(schema.lessons).set({ status: "draft" }).where(eq(schema.lessons.id, lessonId));
    } else if (action === "archive") {
      await db.update(schema.lessons).set({ status: "archived" }).where(eq(schema.lessons.id, lessonId));
    } else if (action === "delete") {
      await db.delete(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lessonId));
      await db.delete(schema.lessons).where(eq(schema.lessons.id, lessonId));
    }
  }
  await logAudit(req.session.adminId, `bulk_${action}`, "lesson");
  res.json({ success: true, count: ids.length });
});


// ============================================================
// NAVIGATION & RELATED CONTENT (prev/next lesson, related topics/videos)
// ============================================================
router.get("/lessons/:id/navigation", async (req, res) => {
  const id = Number(req.params.id);
  const [lesson] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, id)).limit(1);
  if (!lesson) return res.status(404).json({ error: "Lesson not found." });

  // Sequence lessons: prefer same topic, fall back to same subject, ordered
  // by explicit `order` then id — matches however the educator arranged them.
  const scopeField = lesson.topicId ? "topicId" : "subjectId";
  const scopeValue = lesson.topicId || lesson.subjectId;
  const siblings = (await db.select().from(schema.lessons).where(eq(schema.lessons.status, "published")))
    .filter((l: any) => l[scopeField] === scopeValue)
    .sort((a, b) => (a.order - b.order) || (a.id - b.id));

  const idx = siblings.findIndex((l) => l.id === id);
  const prevLesson = idx > 0 ? siblings[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

  // Related topics: other topics within the same unit
  let relatedTopics: any[] = [];
  if (lesson.unitId) {
    relatedTopics = (await db.select().from(schema.topics).where(eq(schema.topics.unitId, lesson.unitId)))
      .filter((t) => t.published && t.id !== lesson.topicId)
      .slice(0, 5);
  }

  // Related lessons: other published lessons in the same subject, excluding self
  const relatedLessons = (await db.select().from(schema.lessons).where(eq(schema.lessons.subjectId, lesson.subjectId)))
    .filter((l) => l.status === "published" && l.id !== id)
    .slice(0, 5);

  // Related videos: YouTube videos attached to this lesson/topic/subject
  const allVideos = await db.select().from(schema.youtubeVideos).where(eq(schema.youtubeVideos.published, true));
  const relatedVideos = allVideos.filter(
    (v) => v.lessonId === id || (lesson.topicId && v.topicId === lesson.topicId) || v.subjectId === lesson.subjectId
  ).slice(0, 3);

  res.json({
    prevLesson: prevLesson ? { id: prevLesson.id, title: prevLesson.title, slug: prevLesson.slug } : null,
    nextLesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title, slug: nextLesson.slug } : null,
    relatedTopics: relatedTopics.map((t) => ({ id: t.id, name: t.name, slug: t.slug })),
    relatedLessons: relatedLessons.map((l) => ({ id: l.id, title: l.title, slug: l.slug })),
    relatedVideos,
  });
});

export default router;

