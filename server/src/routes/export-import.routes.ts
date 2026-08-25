import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireRole } from "../middleware/requireAdmin.js";
import { slugify } from "../lib/slug.js";
import { logAudit } from "../lib/audit.js";

const router = Router();

// Full content export — subjects, units, topics, subtopics, lessons + their
// blocks. Does NOT include subscribers/enquiries (private data never exported
// without explicit separate authorization).
router.get("/export/content", requireRole("super_admin", "content_admin"), async (_req, res) => {
  const [categories, programs, subjects, units, topics, subtopics, lessons, blocks] = await Promise.all([
    db.select().from(schema.categories),
    db.select().from(schema.programs),
    db.select().from(schema.subjects),
    db.select().from(schema.units),
    db.select().from(schema.topics),
    db.select().from(schema.subtopics),
    db.select().from(schema.lessons),
    db.select().from(schema.lessonBlocks),
  ]);

  res.setHeader("Content-Disposition", `attachment; filename="mech-engineer-soft-content-export-${Date.now()}.json"`);
  res.json({
    exportedAt: new Date().toISOString(),
    categories, programs, subjects, units, topics, subtopics, lessons, blocks,
  });
});

// Bulk JSON import. Conservative by design: only creates NEW subjects/units/
// topics/lessons (matched by slug) — never overwrites existing published
// content, to avoid destabilizing a live site from a bad import file.
router.post("/import/content", requireRole("super_admin", "content_admin"), async (req, res) => {
  const { subjects = [] } = req.body || {};
  if (!Array.isArray(subjects)) return res.status(400).json({ error: "Expected a `subjects` array." });

  let created = { subjects: 0, units: 0, topics: 0, lessons: 0 };

  for (const s of subjects) {
    if (!s.name || !s.programId || !s.categoryId) continue;
    const slug = slugify(s.name);
    const existing = await db.select().from(schema.subjects).where(eq(schema.subjects.slug, slug)).limit(1);
    let subjectId: number;
    if (existing.length) {
      subjectId = existing[0].id;
    } else {
      const [row] = await db.insert(schema.subjects).values({ ...s, slug, published: false }).returning();
      subjectId = row.id;
      created.subjects += 1;
    }

    for (const u of s.units || []) {
      const [unitRow] = await db.insert(schema.units).values({ ...u, subjectId, published: false }).returning();
      created.units += 1;

      for (const t of u.topics || []) {
        const topicSlug = slugify(t.name);
        const [topicRow] = await db.insert(schema.topics).values({ ...t, unitId: unitRow.id, slug: topicSlug, published: false }).returning();
        created.topics += 1;

        for (const l of t.lessons || []) {
          const lessonSlug = slugify(`${l.title}-${Date.now()}`);
          const [lessonRow] = await db
            .insert(schema.lessons)
            .values({ ...l, subjectId, unitId: unitRow.id, topicId: topicRow.id, slug: lessonSlug, status: "draft" })
            .returning();
          created.lessons += 1;
          if (Array.isArray(l.blocks) && l.blocks.length) {
            await db.insert(schema.lessonBlocks).values(
              l.blocks.map((b: any, i: number) => ({ lessonId: lessonRow.id, type: b.type, order: i, data: b.data || {} }))
            );
          }
        }
      }
    }
  }

  await logAudit(req.session.adminId, "import_content", "content");
  res.json({ success: true, created, note: "All imported content is created as Draft — review and publish from Admin → Lessons." });
});

export default router;
