import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";

const router = Router();

router.get("/search", async (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q || q.length < 2) return res.json([]);

  const [subjects, topics, lessons] = await Promise.all([
    db.select().from(schema.subjects).where(eq(schema.subjects.published, true)),
    db.select().from(schema.topics).where(eq(schema.topics.published, true)),
    db.select().from(schema.lessons).where(eq(schema.lessons.status, "published")),
  ]);

  const results: any[] = [];

  for (const s of subjects) {
    if (s.name.toLowerCase().includes(q) || (s.shortDescription || "").toLowerCase().includes(q)) {
      results.push({ type: "Subject", title: s.name, excerpt: s.shortDescription, url: `/study/${s.slug}` });
    }
  }
  for (const t of topics) {
    if (t.name.toLowerCase().includes(q) || (t.shortDescription || "").toLowerCase().includes(q)) {
      results.push({ type: "Topic", title: t.name, excerpt: t.shortDescription, url: `/study/topic/${t.slug}` });
    }
  }
  for (const l of lessons) {
    if (l.title.toLowerCase().includes(q) || (l.shortDescription || "").toLowerCase().includes(q)) {
      results.push({ type: "Lesson", title: l.title, excerpt: l.shortDescription, url: `/study/lesson/${l.slug}` });
    }
  }

  res.json(results.slice(0, 30));
});

export default router;
